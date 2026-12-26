import type { PropsWithChildren } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AuthCardProps = PropsWithChildren<{ title: string; description: string }>;

/** Centered card matching the sign-in and sign-up forms. */
export const AuthCard = ({ title, description, children }: AuthCardProps) => (
  <div className="flex min-h-svh flex-col items-center justify-center px-6 py-8">
    <Card className="w-full p-8 sm:w-[456px] sm:p-12">
      <CardHeader className="px-0">
        <CardTitle className="text-3xl font-semibold text-blue-600 dark:text-blue-400">
          {title}
        </CardTitle>
        <CardDescription className="font-medium">{description}</CardDescription>
      </CardHeader>
      <CardContent className="px-0">{children}</CardContent>
    </Card>
  </div>
);
