/** Example code for both playgrounds. */
export const yaml = `ssls:
  - id: partner-api
    snis: ["api.example.org"]
    cert: $env://PARTNER_API_CERT # from the certificate page of the environment, never the file itself
    key: $env://PARTNER_API_KEY`;
export const command = 'CNAME gateway.frank.example.org';
