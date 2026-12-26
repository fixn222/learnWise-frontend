import { BACKEND_BASE_URL } from "@/constants";
import type { CreateResponse, ListResponse } from "@/types/index.types";
import type { HttpError } from "@refinedev/core";
import {
  createDataProvider,
  type CreateDataProviderOptions,
} from "@refinedev/rest";

const buildHttpError = async (response: Response): Promise<HttpError> => {
  let message = "Request failed";

  try {
    const payload = (await response.json()) as { message?: string };
    if (payload?.message) message = payload.message;
  } catch {
    // The body wasn't JSON, so keep the default message.
  }

  return { message, statusCode: response.status };
};

// Filter fields the API understands, and the query parameter each one maps to.
const FILTER_PARAMS: Record<string, Record<string, string>> = {
  subjects: { department: "department", name: "search", code: "search" },
  users: { role: "role", name: "search", email: "search" },
};

const options: CreateDataProviderOptions = {
  getList: {
    getEndpoint: ({ resource }) => resource,

    buildQueryParams: async ({ resource, pagination, filters }) => {
      const params: Record<string, string | number> = {
        page: pagination?.currentPage ?? 1,
        limit: pagination?.pageSize ?? 10,
      };

      filters?.forEach((filter) => {
        if (!("field" in filter)) return;
        const param = FILTER_PARAMS[resource]?.[filter.field];
        if (param && filter.value != null && filter.value !== "") {
          params[param] = String(filter.value);
        }
      });

      return params;
    },

    mapResponse: async (response) => {
      if (!response.ok) throw await buildHttpError(response);
      const payload = (await response.json()) as ListResponse;
      return payload.data ?? [];
    },

    getTotalCount: async (response) => {
      const payload = (await response.json()) as ListResponse;
      return payload.pagination?.total ?? payload.data?.length ?? 0;
    },
  },

  create: {
    getEndpoint: ({ resource }) => resource,
    buildBodyParams: async ({ variables }) => variables,
    mapResponse: async (response) => {
      const json = (await response.json()) as CreateResponse;
      return json.data ?? {};
    },
    transformError: buildHttpError,
  },
};

const { dataProvider } = createDataProvider(BACKEND_BASE_URL, options, {
  // Sends the session cookie to the API.
  credentials: "include",
});

export { dataProvider };
