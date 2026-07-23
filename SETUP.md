# Setup Guide

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Database Setup

1. Create a MySQL database:
   ```sql
   CREATE DATABASE ecommerce_db;
   ```

2. Update database credentials in `backend/config/db.js` or set environment variables:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=ecommerce_db
   ```

3. Run the schema file:
   ```bash
   mysql -u root -p ecommerce_db < database/schema.sql
   ```

4. **Important**: Update the admin password hash in the database:
   ```sql
   -- Generate a bcrypt hash for 'admin123' using Node.js:
   -- const bcrypt = require('bcryptjs');
   -- bcrypt.hash('admin123', 10).then(hash => console.log(hash));
   
   -- Then update the database:
   UPDATE users SET password = 'YOUR_GENERATED_HASH' WHERE username = 'admin';
   ```

   Or use this quick Node.js script:
   ```javascript
   const bcrypt = require('bcryptjs');
   bcrypt.hash('admin123', 10).then(hash => {
     console.log('Hash:', hash);
     // Use this hash in the UPDATE query above
   });
   ```

### 3. Environment Variables (Optional)

Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root
DB_NAME=
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
PORT=3000
NODE_ENV=development
```

### 4. Create Upload Directory

```bash
mkdir -p public/uploads/products
```

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
npm start
# or for development with auto-reload
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run frontend
```

The application will be available at:
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000

### 6. Default Login Credentials

- **Admin**: 
  - Username: `admin`
  - Password: `admin123` (update hash in database first)

- **Customer**: Register a new account through the registration page

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `backend/config/db.js`
- Ensure database exists and schema is loaded

### Port Already in Use
- Change PORT in `.env` or update `backend/server.js`
- Update frontend proxy in `frontend/package.json` if backend port changes

### Image Upload Issues
- Ensure `public/uploads/products` directory exists
- Check file permissions
- Verify multer configuration in `backend/routes/productRoutes.js`

### Razorpay Payment Issues
- Verify Razorpay credentials in `.env` or `backend/server.js`
- Check Razorpay script is loaded in `frontend/public/index.html`

## Production Deployment

1. Build the React app:
   ```bash
   cd frontend
   npm run build
   cd ..
   ```

2. Set `NODE_ENV=production` in environment variables

3. The backend will automatically serve the React build files

4. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start backend/server.js --name classiqually
   ```

5. Set up reverse proxy (nginx) for production

## Features to Test

- ✅ User registration and login
- ✅ Product browsing and search
- ✅ Add to cart functionality
- ✅ Wishlist functionality
- ✅ Checkout process
- ✅ Razorpay payment integration
- ✅ Admin dashboard
- ✅ Product management (CRUD)
- ✅ Order management
- ✅ Customer management
- ✅ Stock management
