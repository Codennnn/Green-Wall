const GITHUB_USERNAME_RE = /^[a-z\d](?:[a-z\d-]{0,38}[a-z\d])?$/i
const GITHUB_REPO_NAME_RE = /^[a-z\d._-]{1,100}$/i
const CONTRIBUTION_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/

export function isValidGitHubUsername(username: string): boolean {
  return GITHUB_USERNAME_RE.test(username)
}

export function isValidGitHubRepoName(repo: string): boolean {
  return GITHUB_REPO_NAME_RE.test(repo)
}

export function isValidContributionYear(year: number): boolean {
  const currentYear = new Date().getFullYear()

  return Number.isInteger(year) && year >= 2008 && year <= currentYear
}

/**
 * 校验 YYYY-MM-DD 格式的贡献日期
 */
export function isValidContributionDate(date: string): boolean {
  const match = CONTRIBUTION_DATE_RE.exec(date)

  if (!match) {
    return false
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const utcDate = new Date(Date.UTC(year, month - 1, day))
  const isValidDate
    = utcDate.getUTCFullYear() === year
      && utcDate.getUTCMonth() === month - 1
      && utcDate.getUTCDate() === day

  return isValidDate && isValidContributionYear(year)
}
