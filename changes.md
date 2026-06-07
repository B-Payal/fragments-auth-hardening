# Still In? – Bug Fix Log

## 1. Hardcoded JWT Secret & Missing Expiry

### The Problem

The JWT secret was hardcoded directly in the source code and tokens were created without an expiration time.

### The Discovery

During code review of `auth/jwt.js`, I found:

```js
const SECRET = 'fragments-secret-key';
```

and:

```js
jwt.sign(payload, SECRET);
```

No `expiresIn` option was configured.

### The Fix

* Moved the JWT secret to an environment variable (`JWT_SECRET`).
* Added validation to ensure the server does not start without a configured secret.
* Added token expiration using:

```js
expiresIn: '1h'
```

### Security Impact

This prevents secret exposure in source control and ensures stolen tokens eventually become invalid.

---

## 2. Missing Role in JWT Payload

### The Problem

User roles were returned in API responses but were not embedded in JWTs.

### The Discovery

Both signup and login routes generated tokens using:

```js
signToken({ userId: user.id });
```

As a result, role-based authorization could not reliably use JWT data.

### The Fix

Updated token generation to include the user's role:

```js
signToken({
  userId: user.id,
  role: user.role
});
```

### Security Impact

Role information is now cryptographically signed and available to authorization middleware.

---

## 3. Frontend Trusted Role from localStorage

### The Problem

The frontend stored and trusted the user's role in localStorage.

### The Discovery

`AuthContext` contained:

```js
localStorage.setItem('role', data.user.role);
```

and

```js
localStorage.getItem('role');
```

A user could manually change their role through browser DevTools.

### The Fix

* Removed role storage from localStorage.
* Decoded the JWT on the frontend using `jwt-decode`.
* Derived role information directly from the signed token.

### Security Impact

Frontend authorization now uses trusted JWT claims rather than editable browser storage.

---

## 4. Missing Role-Based Authorization

### The Problem

Protected routes did not enforce proper permissions.

### The Discovery

The fragments routes allowed unauthorized actions:

* Any authenticated user could create fragments.
* Contributors could edit any fragment.
* Any authenticated user could approve fragments.
* Any authenticated user could delete fragments.

### The Fix

Implemented role checks for all sensitive operations:

| Route            | Allowed Roles                          |
| ---------------- | -------------------------------------- |
| Create Fragment  | Contributor, Curator, Admin            |
| Edit Fragment    | Contributor (own only), Curator, Admin |
| Approve Fragment | Curator, Admin                         |
| Delete Fragment  | Admin                                  |

Added ownership validation for contributors when editing fragments.

### Security Impact

Users can now perform only actions appropriate to their assigned role.

---

## 5. CORS & CSRF Protection

### The Problem

The API lacked CSRF protection and accepted requests without validating intended frontend usage.

### The Discovery

The server had permissive request handling and did not validate CSRF headers for state-changing operations.

### The Fix

* Restricted CORS to the trusted frontend origin.
* Added support for the `X-CSRF-Token` header.
* Implemented CSRF middleware.
* Applied CSRF validation to POST, PUT, and DELETE endpoints.

### Security Impact

Helps prevent unauthorized cross-site requests and limits API access to trusted origins.

---

## 6. Logout Did Not Invalidate Tokens

### The Problem

Logging out only removed the token from localStorage.

### The Discovery

The logout process was entirely client-side:

```js
logout();
navigate('/login');
```

A copied JWT could still be used after logout.

### The Fix

* Added a server-side logout endpoint.
* Implemented a token blacklist.
* Updated authentication middleware to reject revoked tokens.
* Updated the frontend logout button to call the logout API before clearing local state.

### Security Impact

Previously issued tokens can no longer be reused after logout.

---

# Summary

The application was hardened by:

* Securing JWT secrets with environment variables.
* Adding token expiration.
* Embedding roles into JWTs.
* Removing trust in client-controlled role storage.
* Implementing role-based authorization.
* Restricting CORS and adding CSRF protection.
* Adding server-side token invalidation on logout.

These changes significantly improve authentication, authorization, and session security while maintaining existing application functionality.
