interface ProblemDetails {
  title?: string
  code?: string
  errors?: Record<string, string[]>
}

/** A response in which the API reports an error. */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  /** Validation messages grouped by request field. */
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, problem: ProblemDetails = {}) {
    super(problem.title ?? `The request failed with status ${status}.`)
    this.name = 'ApiError'
    this.status = status
    this.code = problem.code
    this.fieldErrors = problem.errors ?? {}
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    // Some errors have no body, such as 401, or are not JSON, such as proxy errors.
    const problem = await response.json().catch(() => undefined)
    return new ApiError(response.status, problem ?? undefined)
  }
}
