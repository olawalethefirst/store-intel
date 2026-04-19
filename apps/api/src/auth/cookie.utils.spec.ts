import { getCookieValue } from './cookie.utils';

describe('getCookieValue', () => {
  it('returns undefined when the cookie header is missing', () => {
    expect(getCookieValue(undefined, 'refresh_token')).toBeUndefined();
  });

  it('returns undefined when the named cookie is not present', () => {
    expect(
      getCookieValue('session=abc; theme=dark', 'refresh_token'),
    ).toBeUndefined();
  });

  it('extracts a named cookie from a single-cookie header', () => {
    expect(getCookieValue('refresh_token=abc123', 'refresh_token')).toBe(
      'abc123',
    );
  });

  it('extracts a named cookie from a multi-cookie header', () => {
    expect(
      getCookieValue(
        'session=abc; refresh_token=token123; theme=dark',
        'refresh_token',
      ),
    ).toBe('token123');
  });

  it('handles optional spaces around cookie entries', () => {
    expect(
      getCookieValue(
        'session=abc;  refresh_token=token123 ; theme=dark',
        'refresh_token',
      ),
    ).toBe('token123');
  });

  it('preserves values that contain equals signs', () => {
    expect(
      getCookieValue(
        'session=abc; refresh_token=part1=part2=part3',
        'refresh_token',
      ),
    ).toBe('part1=part2=part3');
  });
});
