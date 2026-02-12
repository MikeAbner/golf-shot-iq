# [Feature Number] [Feature Name]

Example: `0002-user-authentication`

## 1. Goal

We are going to implement standard user authentication/authorization for the application.  A user should be able to come to the web app and sign up for an account using an email address and password (with confirmation field).  A user should be able to sign in to an existing account with their email and password.  And a signed in user should be able to reset their password as well.

## 2. User Stories

- As a user without an account, when I click on "Sign Up" I'm taken to a new page that allows me to enter my email address, password, and password_confirmation to create an account.  When I successfully create an account I am taken to the logged in application. The base of the application should live at "/app"
- As a user with an account, when I click on "Sign In" I'm taken to a new page that allows me to enter my email address and password and log into my account. When I log in I should be taken to /app.
- When a user is currently signed in the landing page should hide the "Sign Up" and "sign in" links and it should show the menu.  The menu should contain links to "Go to App", "Account", and "Sign Out".  The "Account" link should go to the /app url for now.
- A user should remain logged in for 30 days since their last visit to the site.
- When a user clicks on "Sign Out" they should be signed out from the app and forced to sign in again in order to get back to the application.
- Create a users table in the rails style using the command `rails g migration create_users`.  The table should have an id, external_id, email, password_digest, created_at, updated_at
- Add validation to the email fields on each form to make sure they are legit emails before being submitted to the backend
- Add validation that requires the password to be a minimum of 8 characters before submitting to the backend.

## 3. Scope

### In Scope

- User sign up
- User sign in
- Landing page changes.

### Out of Scope

- We will not build forgot password functionality
- We will not build account confirmation functionality
- We will not create an account page

## 4. UX and UI Requirements

- Screens/views affected:
  - A Sign Up screen
  - A Sign In screen
- Required components/interactions:
  - Use the DaisyUI Card Component to encapsulate the forms on the sign up and sign in pages
  - Use the DaisyUI Fieldset component "Fieldset fieldset-legend and label" to contain the form fields.  The fieldset-legend should be shown when field validation fails.
- States: loading, empty, error, success:
- Mobile/desktop behavior differences:

## 5. Data Model Changes

- New entities/tables: users
- Field additions/changes:
- Validation rules:
- Migration requirements:

## 6. API and Backend Changes

- New endpoints:
- Updated endpoints:
- Request/response shapes:
- Auth/authorization rules:
- Error cases and status codes:

## 7. Frontend Behavior

- Routing/navigation changes:
- Client-side validation:
- State management requirements:
- Analytics/tracking events:

## 8. Acceptance Criteria

- [ ] Criterion 1
- [ ] Criterion 2 (testable statement)
- [ ] Criterion 3 (testable statement)

## 9. Edge Cases


## 10. Dependencies


## 11. Open Questions

