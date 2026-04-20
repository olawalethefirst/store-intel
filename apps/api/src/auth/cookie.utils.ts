export function getCookieValue(
  cookieHeader: string | undefined,
  cookieName: string,
) {
  if (!cookieHeader) {
    return undefined;
  }

  const cookies = cookieHeader.split(';');

  for (const cookie of cookies) {
    const [rawName, ...rawValueParts] = cookie.trim().split('=');

    if (rawName === cookieName) {
      return rawValueParts.join('=');
    }
  }

  return undefined;
}
