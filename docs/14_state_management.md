# Deliverable 14: Global State Management

The application keeps frontend state synced using React contexts.

### State Contexts
- **AuthContext**: Manages access token variables, loading flags, and parsed User schemas.
- **Interceptors**: Axios request/response handlers append Authorization headers and automatically invoke silent refresh-token updates on expired session responses.
