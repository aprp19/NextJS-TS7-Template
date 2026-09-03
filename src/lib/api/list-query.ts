import type { PaginationState, SortingState } from "@tanstack/react-table";
import { z } from "zod";

export const listQueryParamsSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).default(10),
  search_key: z.string().optional(),
  sort_by: z.string().optional(),
  sort_order: z.enum(["asc", "desc"]).optional(),
});

export type ListQueryParams = z.infer<typeof listQueryParamsSchema>;

export const listMetaDataApiSchema = z.object({
  count: z.number().optional(),
  limit: z.number().optional(),
  pages: z.number().optional(),
  totalPages: z.number().optional(),
  last_updated: z.string().optional(),
});

export type ListMetaDataApi = z.infer<typeof listMetaDataApiSchema>;

export const listMetaDataSchema = z.object({
  count: z.number(),
  limit: z.number(),
  pages: z.number(),
  totalPages: z.number(),
  last_updated: z.string().optional(),
});

export type ListMetaData = z.infer<typeof listMetaDataSchema>;

export function normalizeListMetaData(
  partial: ListMetaDataApi | undefined,
  params: Pick<ListQueryParams, "limit">,
  listLength: number,
): ListMetaData {
  const count = partial?.count ?? listLength;
  const limit = partial?.limit ?? params.limit;
  const pages = partial?.pages ?? 1;
  const totalPages =
    partial?.totalPages ??
    (count === 0 ? 1 : Math.max(1, Math.ceil(count / limit)));

  return {
    count,
    limit,
    pages,
    totalPages,
    ...(partial?.last_updated ? { last_updated: partial.last_updated } : {}),
  };
}

export const DEFAULT_LIST_QUERY: ListQueryParams = {
  page: 1,
  limit: 10,
};

/** Max rows fetched for select/combobox option lists. */
export const LIST_OPTIONS_LIMIT = 100;

export function createListDataSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    list: z.array(itemSchema),
    meta_data: listMetaDataApiSchema.optional(),
  });
}

export function toAxiosListParams(
  params: ListQueryParams,
): Record<string, string | number> {
  const result: Record<string, string | number> = {
    page: params.page,
    limit: params.limit,
  };

  const searchKey = params.search_key?.trim();
  if (searchKey) {
    result.search_key = searchKey;
  }

  if (params.sort_by) {
    result.sort_by = params.sort_by;
  }

  if (params.sort_order) {
    result.sort_order = params.sort_order;
  }

  return result;
}

export function sortingStateToListQuery(
  sorting: SortingState,
): Pick<ListQueryParams, "sort_by" | "sort_order"> {
  const [first] = sorting;
  if (!first) {
    return {};
  }

  return {
    sort_by: first.id,
    sort_order: first.desc ? "desc" : "asc",
  };
}

export function paginationStateToListQuery(
  pagination: PaginationState,
): Pick<ListQueryParams, "page" | "limit"> {
  return {
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  };
}

export function listQueryToPaginationState(
  params: Pick<ListQueryParams, "page" | "limit">,
): PaginationState {
  return {
    pageIndex: Math.max(params.page - 1, 0),
    pageSize: params.limit,
  };
}

export function listQueryToSortingState(
  params: Pick<ListQueryParams, "sort_by" | "sort_order">,
): SortingState {
  if (!params.sort_by || !params.sort_order) {
    return [];
  }

  return [{ id: params.sort_by, desc: params.sort_order === "desc" }];
}
