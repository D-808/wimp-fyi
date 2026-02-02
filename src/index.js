export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const userAgent = request.headers.get('User-Agent') || 'Unknown';
    const cf = request.cf || {};
    
    // Check if request is from a browser
    const isBrowser = userAgent.includes('Mozilla') && 
                      !userAgent.includes('curl') && 
                      !userAgent.includes('Wget') &&
                      !userAgent.includes('HTTPie');
    
    // Get IP address
    const ip = request.headers.get('CF-Connecting-IP');
    const isIPv6 = ip && ip.includes(':');
    
    // Location string
    const location = cf.country || 'Unknown';
    
    // Help menu
    const helpText = `wmip.fyi - What's My IP

Usage:
  curl wmip.fyi                 Show your IP address
  curl wmip.fyi/ipv4            Show IPv4 address (if available)
  curl wmip.fyi/ipv6            Show IPv6 address (if available)
  curl wmip.fyi/all             Show all information
  curl wmip.fyi/user-agent      Show your user agent
  curl wmip.fyi/headers         Show all HTTP headers
  curl wmip.fyi/asn             Show ASN info
  curl wmip.fyi/json            Output all data as JSON
  curl wmip.fyi/http            Show HTTP protocol details
  curl wmip.fyi/-h              Show this help

Examples:
  curl wmip.fyi
  curl wmip.fyi/json | jq
`;
    
    if (path === '/-h' || path === '/--help' || path === '/help') {
      return new Response(helpText, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // User agent
    if (path === '/user-agent' || path === '/-user-agent' || path === '/--user-agent') {
      return new Response(userAgent + '\n', {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // IPv4 specifically
    if (path === '/ipv4') {
      if (isIPv6) {
        return new Response('Not connected via IPv4\n', {
          headers: { 'Content-Type': 'text/plain' },
        });
      }
      return new Response(`${ip}\n${location}\n`, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // IPv6 specifically
    if (path === '/ipv6') {
      if (!isIPv6) {
        return new Response('Not connected via IPv6\n', {
          headers: { 'Content-Type': 'text/plain' },
        });
      }
      return new Response(`${ip}\n${location}\n`, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // Headers
    if (path === '/headers') {
      let headerText = 'HTTP Headers:\n\n';
      for (const [key, value] of request.headers.entries()) {
        headerText += `${key}: ${value}\n`;
      }
      return new Response(headerText, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // ASN info
    if (path === '/asn') {
      const asnText = `ASN: ${cf.asn || 'Unknown'}
Organization: ${cf.asOrganization || 'Unknown'}
`;
      return new Response(asnText, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // HTTP protocol details
    if (path === '/http') {
      const httpText = `HTTP Version: ${cf.httpProtocol || 'Unknown'}
TLS Version: ${cf.tlsVersion || 'Unknown'}
TLS Cipher: ${cf.tlsCipher || 'Unknown'}
Client TCP RTT: ${cf.clientTcpRtt ? cf.clientTcpRtt + 'ms' : 'Unknown'}
`;
      return new Response(httpText, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // JSON output
    if (path === '/json') {
      const jsonData = {
        ip: ip,
        ipType: isIPv6 ? 'IPv6' : 'IPv4',
        location: {
          country: cf.country
        },
        asn: {
          number: cf.asn,
          organization: cf.asOrganization
        },
        http: {
          protocol: cf.httpProtocol,
          tlsVersion: cf.tlsVersion,
          tlsCipher: cf.tlsCipher,
          clientTcpRtt: cf.clientTcpRtt
        },
        userAgent: userAgent
      };
      
      return new Response(JSON.stringify(jsonData, null, 2) + '\n', {
        headers: { 'Content-Type': 'application/json' },
      });
    }
    
    // All info (text format)
    if (path === '/all') {
      const info = `IP: ${ip}
Type: ${isIPv6 ? 'IPv6' : 'IPv4'}
Country: ${location}
ASN: ${cf.asn || 'Unknown'}
Organization: ${cf.asOrganization || 'Unknown'}
HTTP Version: ${cf.httpProtocol || 'Unknown'}
TLS Version: ${cf.tlsVersion || 'Unknown'}
User-Agent: ${userAgent}
`;
      return new Response(info, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // If browser visits root, show help
    if (path === '/' && isBrowser) {
      return new Response(helpText, {
        headers: { 'Content-Type': 'text/plain' },
      });
    }
    
    // Default: Show whatever IP they're using
    return new Response(`${ip}\n${location}\n`, {
      headers: { 
        'Content-Type': 'text/plain',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }
};
