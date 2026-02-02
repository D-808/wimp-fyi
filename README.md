# wmip.fyi

A simple curl tool for IP address lookup tool.

There are many like it, but this one is mine.

## Usage
```bash
curl wmip.fyi
# <External IP Address>

curl wmip.fyi/json | jq
# JSON output for scripting

curl wmip.fyi/-h
# Show all options 
```

## Deployment

Buy your own Domain
Use Cloudflare Workers and Wrangler to deploy application 
Add custom domain in Cloudflare dashboard under Workers & Pages > Settings > Domains & Routes

