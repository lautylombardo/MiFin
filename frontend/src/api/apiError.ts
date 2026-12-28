interface ProblemDetails {
  title?: string
  code?: string
  errors?: Record<string, string[]>
  [extension: string]: unknown
}

/** A response in which the API reports an error. */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  /** Validation messages grouped by request field. */
  readonly fieldErrors: Record<string, string[]>
  /** Whole body of the response, for the data that only some errors have. */
  readonly details: Readonly<Record<string, unknown>>

  constructor(status: number, problem: ProblemDetails = {}) {
    super(problem.title ?? `The request failed with status ${status}.`)
    this.name = 'ApiError'
    this.status = status
    this.code = problem.code
    this.fieldErrors = problem.errors ?? {}
    this.details = problem
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    // Some errors have no body, such as 401, or are not JSON, such as proxy errors.
    const problem = await response.json().catch(() => undefined)
    return new ApiError(response.status, problem ?? undefined)
  }
}
