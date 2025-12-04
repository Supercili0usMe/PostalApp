```
lab3/
├── backend/
│   ├── alembic/
│   │   ├── versions/
│   │   ├── env.py
│   │   ├── README
│   │   └── script.py.mako
│   ├── app/
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── endpoints/
│   │   │   │   │   ├── __init__.py
│   │   │   │   │   ├── admin.py
│   │   │   │   │   ├── auth.py
│   │   │   │   │   ├── offices.py
│   │   │   │   │   ├── shipments.py
│   │   │   │   │   └── users.py
│   │   │   │   ├── __init__.py
│   │   │   │   └── api.py
│   │   │   ├── __init__.py
│   │   │   └── deps.py
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py
│   │   │   └── security.py
│   │   ├── crud/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   ├── crud_postal.py
│   │   │   └── crud_user.py
│   │   ├── db/
│   │   │   ├── __init__.py
│   │   │   ├── base.py
│   │   │   └── session.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── postal.py
│   │   │   └── user.py
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── post_office.py
│   │   │   ├── shipment.py
│   │   │   ├── token.py
│   │   │   └── user.py
│   │   ├── __init__.py
│   │   └── main.py
│   ├── tests/
│   ├── alembic.ini
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── dist/
│   │   ├── assets/
│   │   │   ├── index-CnSNvMJm.css
│   │   │   └── index-UQS-X1sI.js
│   │   └── index.html
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   ├── admin.js
│   │   │   ├── auth.js
│   │   │   ├── axios.js
│   │   │   ├── offices.js
│   │   │   └── shipments.js
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   └── MainLayout.jsx
│   │   │   ├── Modals/
│   │   │   └── UI/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Admin/
│   │   │   │   └── Dashboard.jsx
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── Level1_Offices/
│   │   │   │   └── OfficeList.jsx
│   │   │   ├── Level2_Shipments/
│   │   │   │   └── ShipmentList.jsx
│   │   │   └── NotFound.jsx
│   │   ├── router/
│   │   │   ├── AppRouter.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── alembic.ini
├── docker-compose.yaml
├── lifetime.pdf
├── README.md
├── temp.md
└── tree_md.py
```
