const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 8017;

// 1. Cấu hình lưu trữ
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, 'public/uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Cấu hình Multer với giới hạn 17 file
const upload = multer({ 
    storage: storage,
    limits: { files: 17 } 
});

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// 2. Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views/master.html'));
});

// Route Upload có xử lý lỗi vượt quá 17 file
app.post('/upload', (req, res) => {
    upload.array('many-files', 17)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({ status: 'error', message: 'Tối đa chỉ được 17 file!' });
            }
            return res.status(400).json({ status: 'error', message: err.message });
        } else if (err) {
            return res.status(500).json({ status: 'error', message: 'Lỗi Server!' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ status: 'error', message: 'Chưa chọn file!' });
        }

        res.json({ status: 'success', count: req.files.length });
    });
});

// Route lấy danh sách file
app.get('/files', (req, res) => {
    const uploadDir = path.join(__dirname, 'public/uploads');
    fs.readdir(uploadDir, (err, files) => {
        if (err) return res.status(500).json([]);
        res.json(files);
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server giới hạn 17 file chạy tại: http://localhost:${PORT}`);
});