import { BACKEND_BASE_URL } from "@/constants";
import type { GetOneResponse, ListResponse } from "@/types/index.types";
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

const mapRecord = async (response: Response) => {
  const json = (await response.json()) as GetOneResponse;
  return json.data ?? {};
};

const options: CreateDataProviderOptions = {
  getList: {
    getEndpoint: ({ resource }) => resource,

    buildQueryParams: async ({ pagination, filters }) => {
      const params: Record<string, string | number> = {
        page: pagination?.currentPage ?? 1,
        limit: pagination?.pageSize ?? 10,
      };

      // Filter fields are named after the API's query parameters.
      filters?.forEach((filter) => {
        if ("field" in filter && filter.value != null && filter.value !== "") {
          params[filter.field] = String(filter.value);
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
    mapResponse: mapRecord,
    transformError: buildHttpError,
  },

  getOne: {
    mapResponse: async (response) => {
      if (!response.ok) throw await buildHttpError(response);
      return mapRecord(response);
    },
  },

  update: {
    mapResponse: mapRecord,
    transformError: buildHttpError,
  },

  deleteOne: {
    mapResponse: mapRecord,
    transformError: buildHttpError,
  },
};

const { dataProvider } = createDataProvider(BACKEND_BASE_URL, options, {
  // Sends the session cookie to the API.
  credentials: "include",
});

export { dataProvider };
