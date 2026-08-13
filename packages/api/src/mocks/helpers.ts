import { HttpResponse } from "msw";

import { config } from "../config";
import type { PaginatedResponse, ValidationErrorResponse } from "../types";

export function route(path: string): string {
  return `${config.apiUrl}${path}`;
}

export function paginate<T>(rows: T[], url: URL, defaultPerPage = 12): PaginatedResponse<T> {
  const perPage = Math.max(1, Number(url.searchParams.get("per_page")) || defaultPerPage);
  const total = rows.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(Math.max(1, Number(url.searchParams.get("page")) || 1), lastPage);

  const start = (currentPage - 1) * perPage;
  const slice = rows.slice(start, start + perPage);

  const pageUrl = (page: number) => {
    const next = new URL(url.toString());
    next.searchParams.set("page", String(page));
    return next.toString();
  };

  return {
    data: slice,
    links: {
      first: pageUrl(1),
      last: pageUrl(lastPage),
      prev: currentPage > 1 ? pageUrl(currentPage - 1) : null,
      next: currentPage < lastPage ? pageUrl(currentPage + 1) : null,
    },
    meta: {
      current_page: currentPage,
      from: slice.length ? start + 1 : null,
      last_page: lastPage,
      path: `${url.origin}${url.pathname}`,
      per_page: perPage,
      to: slice.length ? start + slice.length : null,
      total,
    },
  };
}

export function resource<T>(data: T) {
  return HttpResponse.json({ data });
}

export function created<T>(data: T) {
  return HttpResponse.json({ data }, { status: 201 });
}

export function noContent() {
  return new HttpResponse(null, { status: 204 });
}

export function notFound(message = "No query results for model.") {
  return HttpResponse.json({ message }, { status: 404 });
}

export function unauthenticated() {
  return HttpResponse.json({ message: "Unauthenticated." }, { status: 401 });
}

export function validationFailed(errors: Record<string, string[]>) {
  const firstField = Object.keys(errors)[0];
  const firstMessage = firstField ? errors[firstField]?.[0] : undefined;
  const body: ValidationErrorResponse = {
    message: firstMessage ?? "The given data was invalid.",
    errors,
  };
  return HttpResponse.json(body, { status: 422 });
}

export type Rule =
  | { type: "required" }
  | { type: "string"; max?: number; min?: number }
  | { type: "email" }
  | { type: "in"; values: readonly string[] }
  | { type: "date" }
  | { type: "boolean" }
  | { type: "integer"; min?: number };

export type RuleSet = Record<string, Rule[]>;

function label(field: string): string {
  return field.replace(/_/g, " ");
}

export function validate(payload: Record<string, unknown>, rules: RuleSet): Record<string, string[]> {
  const errors: Record<string, string[]> = {};

  const push = (field: string, message: string) => {
    (errors[field] ??= []).push(message);
  };

  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = payload[field];
    const isEmpty = value === undefined || value === null || value === "";

    const required = fieldRules.some((rule) => rule.type === "required");
    if (required && isEmpty) {
      push(field, `The ${label(field)} field is required.`);
      continue;
    }
    if (isEmpty) continue;

    for (const rule of fieldRules) {
      switch (rule.type) {
        case "string": {
          if (typeof value !== "string") {
            push(field, `The ${label(field)} must be a string.`);
            break;
          }
          if (rule.max !== undefined && value.length > rule.max) {
            push(field, `The ${label(field)} must not be greater than ${rule.max} characters.`);
          }
          if (rule.min !== undefined && value.length < rule.min) {
            push(field, `The ${label(field)} must be at least ${rule.min} characters.`);
          }
          break;
        }
        case "email": {
          if (typeof value !== "string" || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
            push(field, `The ${label(field)} must be a valid email address.`);
          }
          break;
        }
        case "in": {
          if (!rule.values.includes(String(value))) {
            push(field, `The selected ${label(field)} is invalid.`);
          }
          break;
        }
        case "date": {
          if (Number.isNaN(new Date(String(value)).getTime())) {
            push(field, `The ${label(field)} is not a valid date.`);
          }
          break;
        }
        case "boolean": {
          if (typeof value !== "boolean") {
            push(field, `The ${label(field)} field must be true or false.`);
          }
          break;
        }
        case "integer": {
          const parsed = Number(value);
          if (!Number.isInteger(parsed)) {
            push(field, `The ${label(field)} must be an integer.`);
          } else if (rule.min !== undefined && parsed < rule.min) {
            push(field, `The ${label(field)} must be at least ${rule.min}.`);
          }
          break;
        }
      }
    }
  }

  return errors;
}

export function matchesSearch(term: string | null, ...fields: Array<string | null | undefined>) {
  if (!term) return true;
  const needle = term.toLowerCase();
  return fields.some((field) => (field ?? "").toLowerCase().includes(needle));
}

export function sortByDateDesc<T>(rows: T[], key: keyof T): T[] {
  return [...rows].sort(
    (a, b) => new Date(String(b[key])).getTime() - new Date(String(a[key])).getTime(),
  );
}

export function sortByDateAsc<T>(rows: T[], key: keyof T): T[] {
  return [...rows].sort(
    (a, b) => new Date(String(a[key])).getTime() - new Date(String(b[key])).getTime(),
  );
}
