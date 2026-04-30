// ==================== CONFIGURATION ====================
const ADMIN_PASSWORD = 'fajr2024';

// Default Questions
let questions = JSON.parse(localStorage.getItem('fajr_questions')) || [
    {
        id: 1,
        text: "ما هو مستوى خبرتك في المجال؟",
        type: "choice",
        options: ["مبتدئ", "متوسط", "متقدم", "خبير"]
    },
    {
        id: 2,
        text: "كم ساعة يومياً تخصص للتعلم؟",
        type: "choice",
        options: ["أقل من ساعة", "1-2 ساعات", "3-4 ساعات", "أكثر من 4 ساعات"]
    },
    {
        id: 3,
        text: "ما هي أهدافك المستقبلية؟",
        type: "text",
        options: []
    },
    {
        id: 4,
        text: "هل تفضل العمل بشكل فردي أم ضمن فريق؟",
        type: "choice",
        options: ["فردي", "فريق", "كلاهما"]
    },
    {
        id: 5,
        text: "ما هي نقاط قوتك الرئيسية؟",
        type: "text",
        options: []
    },
    {
        id: 6,
        text: "كيف تتعامل مع الضغوطات؟",
        type: "choice",
        options: ["أحافظ على هدوئي", "أبحث عن دعم", "أتعامل معها بمفردي", "أحتاج وقت للتأقلم"]
    },
    {
        id: 7,
        text: "ما هي هواياتك المفضلة؟",
        type: "text",
        options: []
    },
    {
        id: 8,
        text: "هل لديك خبرة سابقة في هذا المجال؟",
        type: "choice",
        options: ["نعم، خبرة واسعة", "نعم، خبرة بسيطة", "لا، أنا مبتدئ"]
    },
    {
        id: 9,
        text: "ما هي توقعاتك من هذا البرنامج؟",
        type: "text",
        options: []
    },
    {
        id: 10,
        text: "هل توصي الآخرين بهذا البرنامج؟",
        type: "choice",
        options: ["بالتأكيد", "ربما", "غير متأكد", "لا"]
    }
];

// Global State
let currentUser = {};
let currentAnswers = {};
let logoImage = localStorage.getItem('fajr_logo_image') || null;
let logoText = localStorage.getItem('fajr_logo_text') || 'فجر';
