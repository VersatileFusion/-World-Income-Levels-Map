# 🌍 نقشه جهانی سطوح درآمد | World Income Levels Map

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.5+-green.svg)](https://www.mongodb.com/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3+-purple.svg)](https://getbootstrap.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.0+-orange.svg)](https://www.chartjs.org/)
[![D3.js](https://img.shields.io/badge/D3.js-7.0+-yellow.svg)](https://d3js.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9+-green.svg)](https://leafletjs.com/)

---

## 📋 فهرست مطالب | Table of Contents

- [معرفی پروژه | Project Overview](#معرفی-پروژه--project-overview)
- [ویژگی‌های کلیدی | Key Features](#ویژگیهای-کلیدی--key-features)
- [تکنولوژی‌های استفاده شده | Technologies Used](#تکنولوژیهای-استفاده-شده--technologies-used)
- [نصب و راه‌اندازی | Installation & Setup](#نصب-و-راهاندازی--installation--setup)
- [ساختار پروژه | Project Structure](#ساختار-پروژه--project-structure)
- [راهنمای استفاده | Usage Guide](#راهنمای-استفاده--usage-guide)
- [API Documentation](#api-documentation)
- [مشارکت | Contributing](#مشارکت--contributing)
- [مجوز | License](#مجوز--license)

---

## 🌟 معرفی پروژه | Project Overview

### فارسی | Persian
این پروژه یک **نقشه تعاملی جهانی** است که سطوح درآمد کشورهای مختلف جهان را با استفاده از تکنولوژی‌های مدرن وب نمایش می‌دهد. این اپلیکیشن شامل چهار بخش اصلی است:

- **نمودارهای پیشرفته**: نمایش داده‌های پیچیده با نمودارهای حرارتی، حبابی، درختی و شبکه‌ای
- **داده‌های زنده**: نمایش آمار لحظه‌ای، اطلاعات آب و هوا و اخبار اقتصادی
- **خط زمانی تعاملی**: نمایش روند تاریخی تغییرات اقتصادی کشورها
- **تحلیل‌های پیشرفته**: تحلیل‌های آماری، خوشه‌بندی و پیش‌بینی‌های هوش مصنوعی

### English | انگلیسی
This project is an **interactive world map** that displays income levels of different countries using modern web technologies. The application includes four main sections:

- **Advanced Charts**: Display complex data with heatmap, bubble, treemap, and network charts
- **Live Data**: Show real-time statistics, weather information, and economic news
- **Interactive Timeline**: Display historical trends of economic changes in countries
- **Advanced Analytics**: Statistical analysis, clustering, and AI-powered predictions

---

## ✨ ویژگی‌های کلیدی | Key Features

### 🗺️ نقشه تعاملی | Interactive Map
- **نقشه جهان با Leaflet**: نمایش کشورها با رنگ‌بندی بر اساس سطح درآمد
- **Interactive World Map with Leaflet**: Display countries with color coding based on income levels
- **جستجو و فیلتر**: امکان جستجوی کشورها و فیلتر بر اساس منطقه و سطح درآمد
- **Search & Filter**: Ability to search countries and filter by region and income level
- **نشانگرهای تعاملی**: کلیک روی کشورها برای مشاهده جزئیات
- **Interactive Markers**: Click on countries to view details

### 📊 نمودارهای پیشرفته | Advanced Charts
- **نمودار حرارتی (Heatmap)**: نمایش تراکم داده‌ها
- **Heatmap Chart**: Display data density
- **نمودار حبابی (Bubble Chart)**: نمایش داده‌های چندبعدی
- **Bubble Chart**: Display multi-dimensional data
- **نمودار درختی (Treemap)**: نمایش سلسله مراتب داده‌ها
- **Treemap Chart**: Display data hierarchy
- **نمودار شبکه‌ای (Network Graph)**: نمایش روابط بین کشورها
- **Network Graph**: Display relationships between countries

### 📈 داده‌های زنده | Live Data
- **آمار لحظه‌ای**: نمایش تغییرات درآمد ناخالص ملی (GNI)
- **Real-time Statistics**: Display changes in Gross National Income (GNI)
- **اطلاعات آب و هوا**: نمایش شرایط آب و هوایی کشورها
- **Weather Information**: Display weather conditions of countries
- **اخبار اقتصادی**: نمایش آخرین اخبار اقتصادی
- **Economic News**: Display latest economic news
- **به‌روزرسانی خودکار**: به‌روزرسانی خودکار داده‌ها
- **Auto-refresh**: Automatic data updates

### ⏰ خط زمانی تعاملی | Interactive Timeline
- **نمایش تاریخی**: نمایش روند تغییرات اقتصادی از 1990 تا 2024
- **Historical Display**: Show economic trends from 1990 to 2024
- **کنترل‌های تعاملی**: پخش، توقف و تنظیم سرعت نمایش
- **Interactive Controls**: Play, pause, and adjust display speed
- **رویدادهای تاریخی**: نمایش رویدادهای مهم اقتصادی
- **Historical Events**: Display important economic events
- **تغییر نقشه**: تغییر رنگ‌بندی نقشه بر اساس سال انتخاب شده
- **Map Changes**: Change map coloring based on selected year

### 🤖 تحلیل‌های پیشرفته | Advanced Analytics
- **تحلیل همبستگی**: بررسی روابط بین متغیرهای اقتصادی
- **Correlation Analysis**: Examine relationships between economic variables
- **خوشه‌بندی**: گروه‌بندی کشورها بر اساس ویژگی‌های مشترک
- **Clustering**: Group countries based on common characteristics
- **پیش‌بینی هوش مصنوعی**: پیش‌بینی روندهای آینده
- **AI Predictions**: Predict future trends
- **بینش‌های هوشمند**: توصیه‌های مبتنی بر داده
- **Smart Insights**: Data-driven recommendations

---

## 🛠️ تکنولوژی‌های استفاده شده | Technologies Used

### Backend | سمت سرور
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **CORS**: Cross-origin resource sharing

### Frontend | سمت کلاینت
- **HTML5**: Structure
- **CSS3**: Styling with modern gradients and animations
- **JavaScript (ES6+)**: Client-side logic
- **Bootstrap 5.3**: Responsive UI framework
- **Leaflet.js**: Interactive maps
- **Chart.js**: Data visualization
- **D3.js**: Advanced data visualization
- **Font Awesome**: Icons

### Libraries & APIs | کتابخانه‌ها و API ها
- **Chart.js**: For various chart types
- **D3.js**: For network graphs and advanced visualizations
- **Leaflet**: For interactive maps
- **Bootstrap**: For responsive design
- **MongoDB**: For data storage

---

## 🚀 نصب و راه‌اندازی | Installation & Setup

### پیش‌نیازها | Prerequisites
- Node.js (version 18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Git

### مراحل نصب | Installation Steps

#### 1. کلون کردن پروژه | Clone the Project
```bash
git clone <repository-url>
cd map
```

#### 2. نصب وابستگی‌ها | Install Dependencies
```bash
npm install
```

#### 3. تنظیم متغیرهای محیطی | Environment Variables
فایل `.env` را در ریشه پروژه ایجاد کنید:
Create a `.env` file in the project root:

```env
MONGODB_URI=mongodb://localhost:27017/mapapp
PORT=3000
```

#### 4. راه‌اندازی پایگاه داده | Database Setup
```bash
npm run setup
```

#### 5. اجرای پروژه | Run the Project
```bash
npm start
```

یا برای توسعه:
Or for development:
```bash
npm run dev
```

#### 6. دسترسی به اپلیکیشن | Access the Application
در مرورگر خود به آدرس زیر بروید:
Navigate to the following URL in your browser:
```
http://localhost:3000
```

---

## 📁 ساختار پروژه | Project Structure

```
map/
├── public/                 # فایل‌های استاتیک | Static files
│   ├── index.html         # صفحه اصلی | Main page
│   └── script.js          # منطق کلاینت | Client logic
├── server.js              # سرور Express | Express server
├── setup.js               # راه‌اندازی پایگاه داده | Database setup
├── package.json           # وابستگی‌ها | Dependencies
├── .env                   # متغیرهای محیطی | Environment variables
└── README.md              # مستندات | Documentation
```

---

## 📖 راهنمای استفاده | Usage Guide

### نقشه تعاملی | Interactive Map
1. **انتخاب نقشه پایه**: از منوی نقشه، نوع نقشه مورد نظر را انتخاب کنید
2. **جستجوی کشور**: در قسمت جستجو، نام کشور مورد نظر را تایپ کنید
3. **فیلتر کردن**: از فیلترهای منطقه و سطح درآمد استفاده کنید
4. **مشاهده جزئیات**: روی کشورها کلیک کنید تا اطلاعات کامل را ببینید

### نمودارهای پیشرفته | Advanced Charts
1. **انتخاب نوع نمودار**: از تب‌های مختلف، نوع نمودار مورد نظر را انتخاب کنید
2. **تنظیم پارامترها**: پارامترهای نمودار را تنظیم کنید
3. **صادر کردن**: نمودارها را در فرمت‌های مختلف صادر کنید
4. **حالت تمام صفحه**: برای مشاهده بهتر، حالت تمام صفحه را فعال کنید

### داده‌های زنده | Live Data
1. **مشاهده آمار**: آمار لحظه‌ای را در کارت‌های مختلف مشاهده کنید
2. **اطلاعات آب و هوا**: شرایط آب و هوایی کشورها را ببینید
3. **اخبار اقتصادی**: آخرین اخبار اقتصادی را مطالعه کنید
4. **به‌روزرسانی خودکار**: تابع به‌روزرسانی خودکار را فعال کنید

### خط زمانی تعاملی | Interactive Timeline
1. **انتخاب سال**: سال مورد نظر را از اسلایدر انتخاب کنید
2. **کنترل پخش**: از دکمه‌های پخش، توقف و تنظیم سرعت استفاده کنید
3. **مشاهده رویدادها**: رویدادهای تاریخی مهم را مشاهده کنید
4. **تغییر نقشه**: تغییرات نقشه را در طول زمان ببینید

### تحلیل‌های پیشرفته | Advanced Analytics
1. **تحلیل همبستگی**: روابط بین متغیرها را بررسی کنید
2. **خوشه‌بندی**: کشورها را بر اساس ویژگی‌های مشترک گروه‌بندی کنید
3. **پیش‌بینی**: روندهای آینده را پیش‌بینی کنید
4. **بینش‌های هوشمند**: توصیه‌های سیستم را مطالعه کنید

---

## 🔌 API Documentation

### Endpoints

#### GET `/api/locations`
دریافت تمام مکان‌های ذخیره شده
Get all saved locations

**Response:**
```json
[
  {
    "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
    "name": "Iran",
    "description": "Islamic Republic of Iran",
    "latitude": 32.4279,
    "longitude": 53.6880,
    "category": "Upper Middle Income",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### POST `/api/locations`
ایجاد مکان جدید
Create a new location

**Request Body:**
```json
{
  "name": "Iran",
  "description": "Islamic Republic of Iran",
  "latitude": 32.4279,
  "longitude": 53.6880,
  "category": "Upper Middle Income"
}
```

#### DELETE `/api/locations/:id`
حذف مکان
Delete a location

---

## 🤝 مشارکت | Contributing

### راهنمای مشارکت | Contribution Guidelines

1. **Fork** پروژه
2. **Branch** جدید ایجاد کنید (`git checkout -b feature/AmazingFeature`)
3. **Commit** تغییرات (`git commit -m 'Add some AmazingFeature'`)
4. **Push** به branch (`git push origin feature/AmazingFeature`)
5. **Pull Request** ایجاد کنید

### استانداردهای کدنویسی | Coding Standards

- از **ES6+** استفاده کنید
- **JSDoc** برای توضیح توابع
- **Persian** و **English** کامنت‌ها
- **Responsive design** برای تمام صفحات
- **Accessibility** standards

---

## 📄 مجوز | License

این پروژه تحت مجوز **MIT** منتشر شده است.
This project is licensed under the **MIT License**.

---

## 📞 پشتیبانی | Support

برای سوالات و مشکلات:
For questions and issues:

- **GitHub Issues**: [Create an issue](https://github.com/your-repo/issues)
- **Email**: your-email@example.com
- **Documentation**: [Wiki](https://github.com/your-repo/wiki)

---

## 🙏 تشکر و قدردانی | Acknowledgments

- **World Bank**: برای داده‌های اقتصادی
- **OpenStreetMap**: برای نقشه‌های پایه
- **Chart.js Team**: برای کتابخانه نمودارها
- **D3.js Team**: برای کتابخانه تجسم داده
- **Leaflet Team**: برای کتابخانه نقشه

---

<div align="center">

**با ❤️ ساخته شده برای جامعه توسعه‌دهندگان**

**Built with ❤️ for the developer community**

</div>