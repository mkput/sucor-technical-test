import { ServiceResponse } from "$entities/Service";
import { Response } from "express";

export const MIME_TYPE = {
  PDF: "application/pdf",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
}

const MIME_TYPE_EXTENSION: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx"
}

/**
 * Base of response handler
 * Note: `should not be used in controller`
 * @param res response object from Express
 * @param status  - status code of a response
 * @param content - the response data
 * @param message - description of a response
 * @param errors  - list of errors if any
 */
export const response_handler = (
  res: Response,
  status: number,
  content: unknown = null,
  message = "",
  errors: Array<any> = []
): void => {
  res.status(status).json({ content, message, errors });
};

export const response_bad_request = (
  res: Response,
  message = "Bad Request",
  errors: Array<any> = []
): void => {
  response_handler(res, 400, undefined, message, errors);
};

export const response_unauthorized = (
  res: Response,
  message = "Unauthorized",
  errors: Array<string> = []
): void => {
  response_handler(res, 401, undefined, message, errors);
};

export const response_forbidden = (
  res: Response,
  message = "Forbidden",
  errors: Array<string> = []
): void => {
  response_handler(res, 403, undefined, message, errors);
};

export const response_not_found = (
  res: Response,
  message = "Not Found",
  errors: Array<string> = []
): void => {
  response_handler(res, 404, undefined, message, errors);
};

export const response_conflict = (
  res: Response,
  message = "Conflict",
  errors: Array<string> = []
): void => {
  response_handler(res, 409, undefined, message, errors);
};

export const response_unprocessable_entity = (
  res: Response,
  message = "Unprocessable Entity",
  errors: Array<string> = []
): void => {
  response_handler(res, 422, undefined, message, errors);
};

export const response_internal_server_error = (
  res: Response,
  message = "Internal Server Error",
  errors: Array<string> = []
): void => {
  response_handler(res, 500, undefined, message, errors);
};

export const response_success = (
  res: Response,
  content: unknown = null,
  message = "Success"
): void => {
  response_handler(res, 200, content, message, undefined);
};

export const response_created = (
  res: Response,
  content: unknown = null,
  message = "Created"
): void => {
  response_handler(res, 201, content, message, undefined);
};

export const response_buffer = (
  res: Response,
  fileName: string,
  mimeType: string,
  buffer: Buffer
): void => {
  const extension = MIME_TYPE_EXTENSION[mimeType]
  res.setHeader("Access-Control-Expose-Headers", "content-disposition")
  res.setHeader("content-disposition", `attachment; filename=${fileName}.${extension}`)
  res.setHeader("Content-Type", mimeType)
  res.status(200).send(buffer)
};

export const handleServiceErrorWithResponse = (
  res: Response,
  serviceResponse: ServiceResponse<any>
): void => {
  switch (serviceResponse.err?.code) {
    case 400:
      return response_bad_request(res, serviceResponse.err?.message);
    case 404:
      return response_not_found(res, serviceResponse.err?.message);
    case 401:
      return response_unauthorized(res, serviceResponse.err?.message);
    default:
      return response_internal_server_error(res, serviceResponse.err?.message);
  }
};
