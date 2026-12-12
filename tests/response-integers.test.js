const {
  parseResponseJson,
  buildYapiCallbackParams,
  processBackgroundResponse
} = require('../src/helpers/response-handler.js');

test('preserves signed Long values across YApi and background response processing', () => {
  const body = '{"ids":[9223372036854775807,-9223372036854775808,9007199254740991,9007199254740992]}';
  const response = { status: 200, headers: { 'content-type': 'application/json' }, body };
  const ids = ['9223372036854775807', '-9223372036854775808', 9007199254740991, '9007199254740992'];
  expect(parseResponseJson(body).ids).toEqual(ids);
  expect(buildYapiCallbackParams(response).yapiRes.ids).toEqual(ids);
  expect(processBackgroundResponse(response).data.ids).toEqual(ids);
  expect(response.body).toBe(body);
});

test('keeps string escapes, fractional values and exponents intact', () => {
  const text = 'id "9223372036854775807"';
  const body = JSON.stringify({ text });
  expect(parseResponseJson(body)).toEqual({ text });
  expect(parseResponseJson('[1234567890123456.5,1234567890123456e-5]')).toEqual([
    1234567890123456.5, 1234567890123456e-5
  ]);
  expect(parseResponseJson('9223372036854775807')).toBe('9223372036854775807');
  expect(() => parseResponseJson('09223372036854775807')).toThrow();
});
