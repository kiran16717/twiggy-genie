

\# Twiggy Genie - System Architecture



\## 1. Project Overview



Twiggy Genie is a food ordering web application that allows users to explore restaurants, browse menus, manage dietary preferences, filter dishes based on allergens, add items to a cart, and place and track orders.



\## 2. Technology Stack



\### Frontend

\- React.js

\- Vite

\- JavaScript

\- HTML and CSS



\### Backend

\- Node.js

\- Express.js

\- REST APIs

\- JWT Authentication

\- bcryptjs for password hashing



\### Data Storage

\- restaurants.json - Restaurant information

\- dishes.json - Dish and menu information

\- intents.json - Intent-related data

\- Temporary user storage in the Vercel deployment environment



\### Deployment

\- Frontend and backend deployed using Vercel Services.

\- Source code maintained in GitHub.



\## 3. Architecture Diagram



```mermaid

flowchart TD

&#x20;   A\[User] --> B\[React Frontend]

&#x20;   B --> C\[Express Backend]

&#x20;   C --> D\[REST API Routes]

&#x20;   D --> E\[Restaurant Data JSON]

&#x20;   D --> F\[Dish Data JSON]

&#x20;   D --> G\[User Authentication]

&#x20;   G --> H\[JWT Token]

&#x20;   D --> I\[Cart Management]

&#x20;   D --> J\[Order Management]

&#x20;   I --> K\[Order Preview]

&#x20;   K --> J

```



\## 4. Main Components



\### Frontend

The React application provides:

\- Restaurant discovery and search.

\- Restaurant menu browsing.

\- Dietary preference selection.

\- Allergen-based menu filtering.

\- Cart management.

\- Order placement and tracking.



\### Backend

The Express server handles:

\- Restaurant and menu APIs.

\- User registration and login.

\- Password hashing.

\- JWT token generation and verification.

\- Personalized safe-menu filtering.

\- Cart and order operations.



\### Authentication

\- Passwords are hashed using bcryptjs.

\- JWT tokens are generated after successful authentication.

\- Protected APIs validate the token before processing requests.



\## 5. Data Model



The application uses the following logical entities:



\### User

\- id

\- email

\- password (hashed)

\- profile



\### User Profile

\- diet

\- allergens

\- city



\### Restaurant

\- Restaurant ID

\- Name

\- City

\- Cuisine and restaurant details



\### Dish

\- Dish ID

\- Restaurant ID

\- Name

\- Price

\- Dietary and allergen information



\### Cart

\- User ID

\- Dish ID

\- Quantity



\### Order

\- Order ID

\- User ID

\- Items

\- Total amount

\- Order status



\## 6. API Structure



| Method | Endpoint | Purpose |

|---|---|---|

| GET | /api/restaurants | List restaurants |

| GET | /api/restaurants/search | Search restaurants |

| GET | /api/restaurants/:id/menu | Get restaurant menu |

| POST | /api/auth/register | Register user |

| POST | /api/auth/login | Login user |

| POST | /api/eval/token | Generate evaluation token |

| GET | /api/restaurants/:id/safe-menu | Get filtered menu |

| POST | /api/cart/items | Add item to cart |

| GET | /api/cart | View cart |

| GET | /api/cart/preview | Preview order |

| POST | /api/orders | Place order |

| GET | /api/orders/:id | Track order |

| POST | /api/orders/:id/cancel | Cancel order |



\## 7. Main Application Flow



1\. User opens the application.

2\. Frontend requests restaurant data from the backend.

3\. User selects a restaurant and browses its menu.

4\. User provides dietary preferences and allergen information.

5\. Backend filters dishes according to the selected preferences.

6\. User adds dishes to the cart.

7\. Backend calculates the cart preview.

8\. User confirms the order.

9\. Backend creates the order and returns its details.

10\. User can track or cancel the order.



\## 8. Technical Trade-offs and Limitations



\- JSON files are used for restaurant and dish datasets to keep the project simple.

\- JWT provides stateless authentication.

\- bcryptjs is used to avoid storing plain-text passwords.

\- The current Vercel deployment uses temporary `/tmp` storage for user records. This storage is not persistent and is not suitable for production accounts.

\- MongoDB or another persistent database is a planned improvement.

\- Online payment integration is not currently implemented.



\## 9. Future Improvements



\- Integrate MongoDB for persistent user and application data.

\- Improve authentication and session management.

\- Add online payment integration.

\- Improve order management and scalability.

\- Add automated backend and frontend tests.



