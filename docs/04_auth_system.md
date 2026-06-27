# Deliverable 4: Authentication System

The authentication layer implements secure JWT authentication tokens using a dual-token strategy.

### Flow Details
- **Access Tokens**: Short-lived (15 minutes) memory-stored tokens signed with JWT_SECRET, verified by authorization middleware headers.
- **Refresh Tokens**: Long-lived (7 days) HTTP-only secure cookies signed with JWT_REFRESH_SECRET, hashed and stored in database logs to enable server-side token revoking on user logout.
- **Guard Interceptors**: Client interceptor automatically calls refresh token endpoint on receiving 401 unauthorized errors.
