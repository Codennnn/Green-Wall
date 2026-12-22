import { type NextRequest, NextResponse } from 'next/server'

import { ErrorType } from '~/enums'
import {
  isGitHubTokenError,
  runWithGitHubAccessToken,
  tokenResultToMeta,
} from '~/server/auth/get-github-access-token'
import {
  isValidContributionDate,
  isValidGitHubUsername,
} from '~/server/github/validation'
import { fetchContributionDayDetails } from '~/services'
import type {
  ContributionDayDetailsApiResponse,
  ResponseData,
} from '~/types'

/**
 * 强制动态渲染，避免私有数据被缓存
 */
export const dynamic = 'force-dynamic'

interface GetContributionDayRequestParams {
  username: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<GetContributionDayRequestParams> },
) {
  const { username } = await params
  const { searchParams } = request.nextUrl
  const date = searchParams.get('date') ?? ''
  const includePrivate = searchParams.get('includePrivate') === 'true'

  if (!isValidGitHubUsername(username)) {
    return NextResponse.json<ResponseData>(
      { errorType: ErrorType.BadRequest, message: 'Invalid GitHub username' },
      { status: 400 },
    )
  }

  if (!isValidContributionDate(date)) {
    return NextResponse.json<ResponseData>(
      { errorType: ErrorType.BadRequest, message: 'Invalid contribution date' },
      { status: 400 },
    )
  }

  try {
    const { data, tokenResult } = await runWithGitHubAccessToken(
      request,
      username,
      { includePrivate, requiredScopes: ['repo'] },
      ({ token }) => fetchContributionDayDetails({ username, date }, { token }),
    )
    const meta = tokenResultToMeta(tokenResult)

    const response = NextResponse.json<ContributionDayDetailsApiResponse>(
      { data, meta },
      { status: 200 },
    )

    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Vary', 'Cookie')

    return response
  }
  catch (err) {
    if (err instanceof Error) {
      const errorData: ResponseData = {
        errorType: ErrorType.BadRequest,
        message: err.message,
      }

      if (isGitHubTokenError(err)) {
        return NextResponse.json(
          { ...errorData, errorType: ErrorType.BadCredentials },
          { status: 401 },
        )
      }

      return NextResponse.json(errorData, { status: 400 })
    }

    return NextResponse.json<ResponseData>(
      {
        errorType: ErrorType.BadRequest,
        message: 'Failed to fetch contribution day details',
      },
      { status: 400 },
    )
  }
}
