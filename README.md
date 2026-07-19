
# Merchandising UI

This is a code bundle for Merchandising UI. The original project is available at https://www.figma.com/design/D8IskkqWEKkO5c4ESRRjf3/Merchandising-UI.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

---

## Business Process Flow

```mermaid
flowchart TD
    Start([Open SME Website]) --> LoginPage[Login Page]
    LoginPage --> Submit[Enter Email & Password]
    Submit --> BackendCheck[Validate Credentials]

    BackendCheck --> CredsValid{Credentials Valid?}
    CredsValid -->|No| InvalidMsg["Display: Invalid username or password"]
    InvalidMsg --> LoginPage

    CredsValid -->|Yes| RoleCheck{User Role?}

    RoleCheck -->|Admin| AdminDash[Admin Dashboard]
    RoleCheck -->|User| UserDash[User Dashboard]

    AdminDash --> AdminFlow[Admin Business Process]
    UserDash --> UserFlow[User Business Process]

    AdminFlow --> AdminEnd([Continue Admin Flow])
    UserFlow --> UserEnd([Continue User Flow])

    subgraph Auth["Authentication"]
        LoginPage
        Submit
        BackendCheck
        CredsValid
        RoleCheck
    end

    style Start fill:#5B21B6,color:#fff,stroke:none
    style AdminDash fill:#5B21B6,color:#fff,stroke:none
    style UserDash fill:#22C55E,color:#fff,stroke:none
    style InvalidMsg fill:#FEF2F2,color:#EF4444,stroke:#EF4444
```

### Login Flow

| Step | Description |
|------|-------------|
| **Login Page** | User enters email and password |
| **Validate Credentials** | System verifies email and password against the database |
| **Role-Based Redirect** | System automatically determines role from database |
| **Admin Dashboard** | Admin users are redirected to the Admin Dashboard |
| **User Dashboard** | User users are redirected to the User Dashboard |

### Error Handling

| Error | Message | Action |
|-------|---------|--------|
| Invalid credentials | "Invalid username or password" | Return to Login page |
