/* eslint-disable */
/* tslint:disable */
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface PublishServiceDto {
  /**
   * @maxLength 200
   * @example "Расчёт чувствительности"
   */
  name?: string;
  /**
   * @maxLength 500
   * @example "Учебный пример"
   */
  description?: string;
  /** @example 40 */
  age?: number;
  /** @example 70 */
  weight?: number;
  /** Необязательно; при публикации сервер вычисляет по возрасту и весу */
  sensitivityCoefficient?: number;
}

export interface RegisterUserDto {
  /**
   * @maxLength 100
   * @example "yakubova_lab4"
   */
  name: string;
  /**
   * @minLength 8
   * @maxLength 72
   * @example "Lab4-password!"
   */
  password: string;
}

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, HeadersDefaults, ResponseType } from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<FullRequestParams, "body" | "method" | "query" | "path">;

export interface ApiConfig<SecurityDataType = unknown> extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({ securityWorker, secure, format, ...axiosConfig }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({ ...axiosConfig, baseURL: axiosConfig.baseURL || "" });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(params1: AxiosRequestConfig, params2?: AxiosRequestConfig): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method && this.instance.defaults.headers[method.toLowerCase() as keyof HeadersDefaults]) || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] = property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(key, isFileType ? formItem : this.stringifyFormItem(formItem));
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (type === ContentType.FormData && body && body !== null && typeof body === "object") {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (type === ContentType.Text && body && body !== null && typeof body !== "string") {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type && type !== ContentType.FormData ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Чувствительность к инсулину — ЛР4
 * @version 4.0
 * @contact
 *
 * Выполните register и auth. Браузер автоматически отправляет HttpOnly cookie sessionId. Для Postman скопируйте cookie из Application. Чтение доступно гостю; запись — создателю.
 */
export class Api<SecurityDataType extends unknown> extends HttpClient<SecurityDataType> {
  insulin = {
    /**
     * No description
     *
     * @name InsulinControllerGetAuth
     * @request GET:/insulin/auth
     */
    insulinControllerGetAuth: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/insulin/auth`,
        method: "GET",
        ...params,
      }),

    /**
     * No description
     *
     * @name InsulinControllerGetFeed
     * @request GET:/insulin/feed
     */
    insulinControllerGetFeed: (
      query: {
        id: string;
        next: string;
        like: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<void, any>({
        path: `/insulin/feed`,
        method: "GET",
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @name InsulinControllerGetAdd
     * @request GET:/insulin/add
     */
    insulinControllerGetAdd: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/insulin/add`,
        method: "GET",
        ...params,
      }),

    /**
     * No description
     *
     * @name InsulinControllerGetTile
     * @request GET:/insulin/tile
     */
    insulinControllerGetTile: (
      query: {
        ageRange: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<void, any>({
        path: `/insulin/tile`,
        method: "GET",
        query: query,
        ...params,
      }),
  };
  api = {
    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerGetServices
     * @summary Список опубликованных расчётов, доступен гостю
     * @request GET:/api/services
     */
    servicesControllerGetServices: (
      query?: {
        name?: string;
        /** @example 18 */
        ageFrom?: number;
        /** @example 90 */
        ageTo?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<void, any>({
        path: `/api/services`,
        method: "GET",
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerCreate
     * @summary Создать черновик с фото и видео
     * @request POST:/api/services
     * @secure
     */
    servicesControllerCreate: (
      data: {
        name: string;
        description: string;
        age?: number;
        weight?: number;
        /** @format binary */
        image?: File;
        /** @format binary */
        video?: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, void>({
        path: `/api/services`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerGetFeed
     * @summary Лента: первая, выбранная или следующая карточка
     * @request GET:/api/services/feed
     */
    servicesControllerGetFeed: (
      query?: {
        id?: number;
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<void, any>({
        path: `/api/services/feed`,
        method: "GET",
        query: query,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerGetDraft
     * @summary Черновик текущего создателя
     * @request GET:/api/services/draft
     * @secure
     */
    servicesControllerGetDraft: (params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/api/services/draft`,
        method: "GET",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerPublish
     * @summary Заполнить и опубликовать свой черновик
     * @request PUT:/api/services/{id}/publish
     * @secure
     */
    servicesControllerPublish: (id: string, data: PublishServiceDto, params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/api/services/${id}/publish`,
        method: "PUT",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerDelete
     * @summary Удалить свой расчёт
     * @request DELETE:/api/services/{id}
     * @secure
     */
    servicesControllerDelete: (id: string, params: RequestParams = {}) =>
      this.request<any, void>({
        path: `/api/services/${id}`,
        method: "DELETE",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Расчёты
     * @name ServicesControllerSetLike
     * @summary Поставить или отменить лайк
     * @request POST:/api/services/{id}/like
     * @secure
     */
    servicesControllerSetLike: (
      id: string,
      data: {
        value: 0 | 1;
      },
      params: RequestParams = {},
    ) =>
      this.request<any, void>({
        path: `/api/services/${id}/like`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Пользователи
     * @name UsersControllerRegister
     * @summary Регистрация создателя
     * @request POST:/api/users/register
     */
    usersControllerRegister: (data: RegisterUserDto, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/users/register`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Пользователи
     * @name UsersControllerAuth
     * @summary Вход: создаёт Redis-сессию и HttpOnly cookie sessionId
     * @request POST:/api/users/auth
     */
    usersControllerAuth: (data: RegisterUserDto, params: RequestParams = {}) =>
      this.request<void, void>({
        path: `/api/users/auth`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Пользователи
     * @name UsersControllerMe
     * @summary Текущий пользователь сессии
     * @request GET:/api/users/me
     * @secure
     */
    usersControllerMe: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/users/me`,
        method: "GET",
        secure: true,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Пользователи
     * @name UsersControllerLogout
     * @summary Выход: удаление сессии в Redis и куки
     * @request POST:/api/users/logout
     * @secure
     */
    usersControllerLogout: (params: RequestParams = {}) =>
      this.request<void, any>({
        path: `/api/users/logout`,
        method: "POST",
        secure: true,
        ...params,
      }),
  };
}
