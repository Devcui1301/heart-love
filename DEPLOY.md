# Hướng dẫn Deploy lên GitHub Pages

## Cách 1: Sử dụng GitHub Pages (Đơn giản nhất)

### Bước 1: Tạo Repository trên GitHub
1. Đăng nhập vào GitHub (https://github.com)
2. Click vào dấu "+" ở góc trên bên phải, chọn "New repository"
3. Đặt tên repository (ví dụ: `3d-love-heart` hoặc `love-website`)
4. Chọn **Public** (quan trọng để GitHub Pages hoạt động)
5. **KHÔNG** tích vào "Initialize with README"
6. Click "Create repository"

### Bước 2: Upload files lên GitHub

#### Cách A: Sử dụng GitHub Desktop (Dễ nhất)
1. Tải GitHub Desktop: https://desktop.github.com
2. Mở GitHub Desktop
3. File → Add Local Repository
4. Chọn thư mục `3D-love`
5. Commit với message: "Initial commit"
6. Publish repository lên GitHub

#### Cách B: Sử dụng Git Command Line
Mở Terminal trong thư mục `3D-love` và chạy:

```bash
# Khởi tạo git repository
git init

# Thêm tất cả files
git add .

# Commit
git commit -m "Initial commit - 3D Love Heart Website"

# Thêm remote repository (thay YOUR_USERNAME và REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push lên GitHub
git branch -M main
git push -u origin main
```

#### Cách C: Upload trực tiếp trên GitHub
1. Vào repository vừa tạo
2. Click "uploading an existing file"
3. Kéo thả tất cả files: `index.html`, `style.css`, `script.js`, `images.jpeg`
4. Click "Commit changes"

### Bước 3: Kích hoạt GitHub Pages
1. Vào repository trên GitHub
2. Click tab **Settings** (ở menu trên)
3. Scroll xuống phần **Pages** (bên trái)
4. Ở phần **Source**, chọn branch **main** và folder **/ (root)**
5. Click **Save**
6. Đợi vài phút, GitHub sẽ tạo link: `https://YOUR_USERNAME.github.io/REPO_NAME/`

### Bước 4: Chia sẻ link
Sau khi GitHub Pages hoạt động, bạn sẽ có link công khai:
```
https://YOUR_USERNAME.github.io/REPO_NAME/
```

Ví dụ: `https://tevo.github.io/3d-love-heart/`

---

## Cách 2: Sử dụng Netlify (Nhanh hơn, không cần public repo)

1. Vào https://www.netlify.com
2. Đăng ký/đăng nhập bằng GitHub
3. Kéo thả thư mục `3D-love` vào Netlify
4. Netlify sẽ tự động tạo link: `https://random-name.netlify.app`
5. Có thể đổi tên miền tùy chỉnh

---

## Lưu ý quan trọng

✅ **Đảm bảo file `images.jpeg` được upload** - ảnh nền cần có trong repository

✅ **Kiểm tra link ảnh trong HTML** - đảm bảo đường dẫn đúng: `src="images.jpeg"`

✅ **GitHub Pages mất vài phút để deploy** - đợi 2-5 phút sau khi bật Pages

✅ **Nếu website không hiển thị đúng**, kiểm tra Console trong trình duyệt (F12) để xem lỗi

---

## Troubleshooting

**Website không load được?**
- Kiểm tra tên file: phải là `index.html` (chữ i thường)
- Kiểm tra đường dẫn ảnh: `images.jpeg` phải cùng thư mục
- Đợi thêm vài phút để GitHub deploy

**3D Heart không hiển thị?**
- Kiểm tra kết nối internet (cần load Three.js từ CDN)
- Mở Console (F12) xem có lỗi JavaScript không

**Ảnh nền không hiển thị?**
- Đảm bảo file `images.jpeg` đã được upload
- Kiểm tra tên file (phân biệt chữ hoa/thường)

