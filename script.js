// ==========================================
// 1. KHAI BÁO BIẾN TOÀN CỤC & CẤU HÌNH
// ==========================================
// THAY LINK NÀY BẰNG LINK API SHEETDB CỦA FILE "LỜI CHÚC" CỦA BẠN
const SHEETDB_WISH_URL = "https://sheetdb.io/api/v1/stynbnfea69h5"; 

const mapContainer = document.getElementById('map-container');
const allModals = document.querySelectorAll('.modal-overlay');
const closeBtns = document.querySelectorAll('.close-btn');
const locations = document.querySelectorAll('.location-group');

// Các biến cho phần Lời Chúc
const wishListModal = document.getElementById('wish-list-modal');
const wishFormModal = document.getElementById('wish-form-modal');
const wishesContainer = document.getElementById('wishes-container');
const wishForm = document.getElementById('wish-form');

// Các biến cho phần Tân Cử Nhân Nhí & Thư Mời
const myModal = document.getElementById('my-modal'); // <-- Đã fix lỗi khai báo biến
const secretInvitation = document.getElementById('secret-invitation');
const letterModal = document.getElementById('letter-modal');


// ==========================================
// 2. CƠ CHẾ ĐÓNG/MỞ MODAL CHUNG TỪ BẢN ĐỒ
// ==========================================
// Hàm đóng TẤT CẢ các modal và gỡ mờ nền
function closeAllModals() {
    allModals.forEach(modal => modal.classList.remove('show'));
    mapContainer.classList.remove('blur-bg');
}

// Bắt sự kiện click vào các địa điểm trên bản đồ
locations.forEach(location => {
    location.addEventListener('click', function() {
        closeAllModals(); // Đóng các modal khác trước khi mở cái mới
        
        // Đọc data-target xem địa điểm này muốn mở Modal nào
        const targetModalId = this.getAttribute('data-target');
        
        if (targetModalId) {
            const targetModal = document.getElementById(targetModalId);
            if (targetModal) {
                targetModal.classList.add('show');
                mapContainer.classList.add('blur-bg');
            }
        }
    });
});

// Gắn sự kiện Click cho TẤT CẢ các nút X (bao gồm cả thư mời)
closeBtns.forEach(btn => {
    btn.addEventListener('click', closeAllModals);
});


// ==========================================
// 3. LOGIC BÍ MẬT: TỪ AVATAR SANG THƯ MỜI
// ==========================================
if (secretInvitation) {
    secretInvitation.addEventListener('click', () => {
        // Tắt Modal Avatar đi
        myModal.classList.remove('show');
        
        // Bật Modal Thư Mời lên (nền vẫn đang mờ sẵn nên không cần add thêm)
        letterModal.classList.add('show');
    });
}


// ==========================================
// 4. LOGIC HANG LỜI CHÚC (ĐỔI UI & XỬ LÝ DỮ LIỆU)
// ==========================================
const openWishFormBtn = document.getElementById('open-wish-form-btn');
const backToWishesBtn = document.getElementById('back-to-wishes-btn');

// Bấm "Viết Lời Chúc Mới" -> Tắt Danh sách, Bật Form
if (openWishFormBtn) {
    openWishFormBtn.addEventListener('click', () => {
        wishListModal.classList.remove('show');
        wishFormModal.classList.add('show');
    });
}

// Bấm "Quay lại" -> Tắt Form, Bật Danh sách
if (backToWishesBtn) {
    backToWishesBtn.addEventListener('click', () => {
        wishFormModal.classList.remove('show');
        wishListModal.classList.add('show');
    });
}

// --- HÀM TẢI LỜI CHÚC (GET) ---
async function loadWishes() {
    if (!wishesContainer) return;
    
    try {
        const response = await fetch(SHEETDB_WISH_URL);
        const data = await response.json();
        
        wishesContainer.innerHTML = ""; // Xóa chữ "Đang tải..."
        
        if (data.length === 0) {
            wishesContainer.innerText = "Chưa có lời chúc nào. Bạn hãy là người đầu tiên nhé!";
            return;
        }

        // Đổ dữ liệu ra màn hình
        data.forEach(item => {
            const p = document.createElement('p');
            // Cấu trúc HTML của lời chúc, bạn có thể style lại bằng CSS
            p.innerHTML = `<strong>${item.name}</strong>: ${item.message}`;
            p.style.borderBottom = "1px solid #ccc";
            p.style.paddingBottom = "10px";
            wishesContainer.appendChild(p);
        });
    } catch (error) {
        wishesContainer.innerText = "Không thể tải lời chúc lúc này.";
        console.error("Lỗi tải data:", error);
    }
}

// Chạy hàm tải lời chúc ngay khi vừa mở web
loadWishes();

// --- HÀM GỬI LỜI CHÚC (POST) ---
if (wishForm) {
    wishForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Ngăn tải lại trang
        
        // 1. Tóm lấy dữ liệu người dùng gõ vào các ô Input
        const nameInput = document.getElementById('wish-name').value;
        const messageInput = document.getElementById('wish-message').value;
        const submitBtn = this.querySelector('.submit-btn');

        // Hiệu ứng UX: Đổi chữ nút bấm thành Đang gửi để tránh người dùng bấm liên tục
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "Đang gửi...";
        submitBtn.disabled = true;

        // 2. Đóng gói dữ liệu theo đúng cấu trúc JSON Object mà SheetDB yêu cầu
        const formData = {
            data: {
                name: nameInput,       // Key "name" này đẩy vào cột A (ô A1: name)
                message: messageInput  // Key "message" này đẩy vào cột B (ô B1: message)
            }
        };

        try {
            // 3. Dùng Fetch API để bắn một HTTP POST request lên máy chủ SheetDB
            const response = await fetch(SHEETDB_WISH_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData) // Ép Object thành chuỗi văn bản JSON
            });

            // 4. Kiểm tra phản hồi từ Server
            if (response.ok) {
                alert('Yasss! Lời chúc của bạn đã được lưu lại!');
                this.reset(); // Xóa sạch chữ vừa nhập trong form
                
                // Đổi giao diện: Tắt bảng Form, quay lại bảng danh sách
                wishFormModal.classList.remove('show');
                wishListModal.classList.add('show');
                
                // Kích hoạt hàm GET để kéo danh sách mới nhất về (lời chúc mới sẽ hiện ra luôn)
                loadWishes();
            } else {
                alert('Có lỗi xảy ra, vui lòng thử lại.');
            }
        } catch (error) {
            alert('Không thể kết nối đến máy chủ.');
            console.error("Lỗi gửi data:", error);
        } finally {
            // Khôi phục lại trạng thái nút bấm ban đầu sau khi chạy xong xuôi
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
}

const rsvpForm = document.getElementById('rsvp-form');

if (rsvpForm) {
    rsvpForm.addEventListener('submit', async function(e) {
        e.preventDefault(); // Ngăn Formspree chuyển hướng sang trang khác
        
        const submitBtn = this.querySelector('.submit-btn');
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "Đang gửi...";
        submitBtn.disabled = true;

        // Tự động gom TẤT CẢ dữ liệu trong form nhờ thuộc tính "name"
        const data = new FormData(this); 

        try {
            // Gửi dữ liệu thẳng lên Formspree
            const response = await fetch(this.action, {
                method: this.method,
                body: data,
                headers: {
                    'Accept': 'application/json' // Yêu cầu Formspree trả kết quả ngầm định, không chuyển trang
                }
            });

            if (response.ok) {
                // Thành công!
                alert('Yasss! Sóc Nhúy đã nhận được tín hiệu từ bạn!');
                this.reset(); // Xóa trắng form
                
                // Đóng hộp thoại
                document.getElementById('letter-modal').classList.remove('show');
                document.getElementById('map-container').classList.remove('blur-bg');
            } else {
                alert('Có lỗi xảy ra từ máy chủ, vui lòng thử lại.');
            }
        } catch (error) {
            alert('Lỗi kết nối rồi Sóc ơi!');
        } finally {
            // Phục hồi lại nút bấm
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        }
    });
}