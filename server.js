const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 8017;

// Đảm bảo thư mục public/uploads tồn tại để hiện trong VS Code
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        // Giữ tên gốc để bạn dễ nhìn trong thư mục uploads
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Giới hạn 17 file phía server
const upload = multer({ storage: storage, limits: { files: 17 } });

app.use(express.static('public'));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'master.html'));
});

// API tải lên
app.post('/upload', upload.array('many-files', 17), (req, res) => {
    if (!req.files || req.files.length === 0) return res.status(400).json({ status: 'error' });
    res.json({ status: 'success', count: req.files.length });
});

// API lấy danh sách file để hiển thị bộ đếm thực tế
app.get('/files', (req, res) => {
    fs.readdir(UPLOAD_DIR, (err, files) => {
        if (err) return res.json([]);
        res.json(files);
    });
});

// API xóa file
app.delete('/delete-file/:name', (req, res) => {
    const filePath = path.join(UPLOAD_DIR, req.params.name);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        res.json({ status: 'success' });
    } else {
        res.status(404).json({ status: 'error' });
    }
});

app.listen(PORT, () => console.log(`🚀 Server: http://localhost:${PORT}`));