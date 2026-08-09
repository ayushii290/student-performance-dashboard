/* =========================================================
   STUDENTPRO - STUDENT PERFORMANCE DASHBOARD
   ========================================================= */

// ---------------------------------------------------------
// DATA
// ---------------------------------------------------------

let subjects = JSON.parse(localStorage.getItem("studentSubjects")) || [];

let studentProfile =
    JSON.parse(localStorage.getItem("studentProfile")) || {
        name: "",
        roll: "",
        semester: ""
    };


// ---------------------------------------------------------
// DOM ELEMENTS
// ---------------------------------------------------------

const subjectModal = document.getElementById("subjectModal");
const subjectForm = document.getElementById("subjectForm");

const subjectList = document.getElementById("subjectList");

const averageMarks = document.getElementById("averageMarks");
const averageStatus = document.getElementById("averageStatus");

const attendancePercentage =
    document.getElementById("attendancePercentage");

const attendanceStatus =
    document.getElementById("attendanceStatus");

const bestSubject =
    document.getElementById("bestSubject");

const bestSubjectScore =
    document.getElementById("bestSubjectScore");

const weakSubject =
    document.getElementById("weakSubject");

const weakSubjectScore =
    document.getElementById("weakSubjectScore");

const analysisContent =
    document.getElementById("analysisContent");

const recommendations =
    document.getElementById("recommendations");


// ---------------------------------------------------------
// INITIALIZE APP
// ---------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {

    loadStudentProfile();

    renderSubjects();

    updateDashboard();

});


// ---------------------------------------------------------
// MODAL
// ---------------------------------------------------------

function openSubjectModal() {

    subjectModal.classList.add("show");

    document.getElementById("subjectName").focus();

}


function closeSubjectModal() {

    subjectModal.classList.remove("show");

    subjectForm.reset();

}


// Close modal when clicking outside

subjectModal.addEventListener("click", (event) => {

    if (event.target === subjectModal) {

        closeSubjectModal();

    }

});


// Close modal with Escape

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        closeSubjectModal();

    }

});


// ---------------------------------------------------------
// ADD SUBJECT
// ---------------------------------------------------------

subjectForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name =
        document.getElementById("subjectName").value.trim();

    const internal =
        Number(document.getElementById("internalMarks").value);

    const external =
        Number(document.getElementById("externalMarks").value);

    const attendance =
        Number(document.getElementById("attendance").value);


    // Validation

    if (!name) {

        showToast("Please enter a subject name.");

        return;

    }


    if (internal < 0 || internal > 30) {

        showToast("Internal marks must be between 0 and 30.");

        return;

    }


    if (external < 0 || external > 70) {

        showToast("External marks must be between 0 and 70.");

        return;

    }


    if (attendance < 0 || attendance > 100) {

        showToast("Attendance must be between 0 and 100%.");

        return;

    }


    // Check duplicate subject

    const duplicate =
        subjects.some(
            subject =>
                subject.name.toLowerCase() === name.toLowerCase()
        );


    if (duplicate) {

        showToast("This subject already exists.");

        return;

    }


    const total = internal + external;

    const percentage = total;


    const newSubject = {

        id: Date.now(),

        name,

        internal,

        external,

        total,

        percentage,

        attendance

    };


    subjects.push(newSubject);

    saveSubjects();

    renderSubjects();

    updateDashboard();

    closeSubjectModal();

    showToast("Subject added successfully.");

});


// ---------------------------------------------------------
// SAVE SUBJECTS
// ---------------------------------------------------------

function saveSubjects() {

    localStorage.setItem(
        "studentSubjects",
        JSON.stringify(subjects)
    );

}


// ---------------------------------------------------------
// RENDER SUBJECTS
// ---------------------------------------------------------

function renderSubjects() {

    if (subjects.length === 0) {

        subjectList.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    📚
                </div>

                <h3>No subjects added yet</h3>

                <p>
                    Add your subjects to start tracking
                    your performance.
                </p>

                <button
                    class="empty-btn"
                    onclick="openSubjectModal()"
                >
                    Add Your First Subject
                </button>

            </div>

        `;

        return;

    }


    subjectList.innerHTML = subjects
        .map(subject => {

            const performanceClass =
                getPerformanceClass(subject.percentage);


            const attendanceClass =
                getAttendanceClass(subject.attendance);


            return `

                <div class="subject-item">

                    <div class="subject-name">

                        <strong>
                            ${escapeHTML(subject.name)}
                        </strong>

                        <small>
                            ${subject.internal}/30 internal
                            •
                            ${subject.external}/70 external
                        </small>

                    </div>


                    <div class="subject-score">

                        <strong>
                            ${subject.percentage}%
                        </strong>

                        <small>
                            ${getPerformanceLabel(
                                subject.percentage
                            )}
                        </small>

                    </div>


                    <div class="progress-container">

                        <div class="progress-label">

                            <span>
                                Performance
                            </span>

                            <span>
                                ${subject.percentage}%
                            </span>

                        </div>

                        <div class="progress-bar">

                            <div
                                class="progress-fill ${performanceClass}"
                                style="width: ${subject.percentage}%"
                            ></div>

                        </div>

                    </div>


                    <div class="subject-attendance">

                        <span
                            class="attendance-value ${attendanceClass}"
                        >
                            ${subject.attendance}% attendance
                        </span>

                    </div>


                    <button
                        class="delete-subject"
                        onclick="deleteSubject(${subject.id})"
                        title="Delete subject"
                    >
                        ×
                    </button>

                </div>

            `;

        })
        .join("");

}


// ---------------------------------------------------------
// DELETE SUBJECT
// ---------------------------------------------------------

function deleteSubject(id) {

    const subject =
        subjects.find(item => item.id === id);


    if (!subject) return;


    const confirmed =
        confirm(
            `Delete ${subject.name} from your subjects?`
        );


    if (!confirmed) return;


    subjects =
        subjects.filter(item => item.id !== id);


    saveSubjects();

    renderSubjects();

    updateDashboard();

    showToast("Subject removed.");

}


// ---------------------------------------------------------
// UPDATE DASHBOARD
// ---------------------------------------------------------

function updateDashboard() {

    if (subjects.length === 0) {

        resetDashboard();

        return;

    }


    // Average marks

    const totalMarks =
        subjects.reduce(
            (sum, subject) =>
                sum + subject.percentage,
            0
        );


    const average =
        totalMarks / subjects.length;


    averageMarks.textContent =
        `${average.toFixed(1)}%`;


    updateAverageStatus(average);


    // Attendance

    const totalAttendance =
        subjects.reduce(
            (sum, subject) =>
                sum + subject.attendance,
            0
        );


    const averageAttendance =
        totalAttendance / subjects.length;


    attendancePercentage.textContent =
        `${averageAttendance.toFixed(1)}%`;


    updateAttendanceStatus(averageAttendance);


    // Best subject

    const best =
        [...subjects].sort(
            (a, b) =>
                b.percentage - a.percentage
        )[0];


    bestSubject.textContent =
        shortenSubjectName(best.name);


    bestSubjectScore.textContent =
        `${best.percentage}% performance`;


    // Weakest subject

    const weak =
        [...subjects].sort(
            (a, b) =>
                a.percentage - b.percentage
        )[0];


    weakSubject.textContent =
        shortenSubjectName(weak.name);


    weakSubjectScore.textContent =
        `${weak.percentage}% performance`;


    generateAnalysis(
        average,
        averageAttendance,
        best,
        weak
    );


    generateRecommendations(
        average,
        averageAttendance,
        best,
        weak
    );

}


// ---------------------------------------------------------
// RESET DASHBOARD
// ---------------------------------------------------------

function resetDashboard() {

    averageMarks.textContent = "0%";

    averageStatus.textContent =
        "Add subjects to begin";


    attendancePercentage.textContent =
        "0%";

    attendanceStatus.textContent =
        "No attendance data";


    bestSubject.textContent =
        "—";

    bestSubjectScore.textContent =
        "No data available";


    weakSubject.textContent =
        "—";

    weakSubjectScore.textContent =
        "No data available";


    analysisContent.innerHTML = `

        <div class="analysis-empty">

            <span>📊</span>

            <p>
                Add subject data to receive
                personalized performance insights.
            </p>

        </div>

    `;


    recommendations.innerHTML = `

        <div class="recommendation neutral">

            <div class="recommendation-icon">
                💡
            </div>

            <div>

                <strong>
                    Start tracking your performance
                </strong>

                <p>
                    Add your subjects and marks to get
                    personalized recommendations.
                </p>

            </div>

        </div>

    `;

}


// ---------------------------------------------------------
// ANALYSIS
// ---------------------------------------------------------

function generateAnalysis(
    average,
    attendance,
    best,
    weak
) {

    let html = "";


    // Overall performance

    if (average >= 85) {

        html += `

            <div class="insight success">

                <div class="insight-icon">
                    🏆
                </div>

                <div>

                    <strong>
                        Excellent academic performance
                    </strong>

                    <p>
                        Your overall average is
                        ${average.toFixed(1)}%.
                        Keep maintaining this level.
                    </p>

                </div>

            </div>

        `;

    } else if (average >= 70) {

        html += `

            <div class="insight info">

                <div class="insight-icon">
                    📈
                </div>

                <div>

                    <strong>
                        Good performance
                    </strong>

                    <p>
                        Your average is
                        ${average.toFixed(1)}%.
                        With consistent revision,
                        you can push it even higher.
                    </p>

                </div>

            </div>

        `;

    } else {

        html += `

            <div class="insight danger">

                <div class="insight-icon">
                    ⚠️
                </div>

                <div>

                    <strong>
                        Improvement needed
                    </strong>

                    <p>
                        Your current average is
                        ${average.toFixed(1)}%.
                        Focus on your weaker subjects.
                    </p>

                </div>

            </div>

        `;

    }


    // Attendance

    if (attendance < 75) {

        html += `

            <div class="insight danger">

                <div class="insight-icon">
                    🚨
                </div>

                <div>

                    <strong>
                        Attendance needs attention
                    </strong>

                    <p>
                        Your average attendance is
                        ${attendance.toFixed(1)}%.
                        Try to maintain at least 75%.
                    </p>

                </div>

            </div>

        `;

    } else if (attendance < 85) {

        html += `

            <div class="insight warning">

                <div class="insight-icon">
                    ⚡
                </div>

                <div>

                    <strong>
                        Attendance is getting close
                    </strong>

                    <p>
                        Your attendance is
                        ${attendance.toFixed(1)}%.
                        Try to improve it consistently.
                    </p>

                </div>

            </div>

        `;

    }


    // Weak subject

    if (weak.percentage < 70) {

        html += `

            <div class="insight warning">

                <div class="insight-icon">
                    📚
                </div>

                <div>

                    <strong>
                        Focus on ${escapeHTML(
                            weak.name
                        )}
                    </strong>

                    <p>
                        This is currently your weakest
                        subject at ${weak.percentage}%.
                    </p>

                </div>

            </div>

        `;

    }


    analysisContent.innerHTML = html;

}


// ---------------------------------------------------------
// RECOMMENDATIONS
// ---------------------------------------------------------

function generateRecommendations(
    average,
    attendance,
    best,
    weak
) {

    const list = [];


    if (weak.percentage < 70) {

        list.push({

            type: "danger",

            icon: "📚",

            title:
                `Prioritize ${weak.name}`,

            text:
                `Your score is ${weak.percentage}%.
                 Give this subject additional revision
                 time this week.`

        });

    }


    if (attendance < 75) {

        list.push({

            type: "danger",

            icon: "🚨",

            title:
                "Improve attendance",

            text:
                `Your average attendance is
                 ${attendance.toFixed(1)}%.
                 You are below the recommended 75% level.`

        });

    } else if (attendance < 85) {

        list.push({

            type: "warning",

            icon: "⚠️",

            title:
                "Keep an eye on attendance",

            text:
                `Your attendance is
                 ${attendance.toFixed(1)}%.
                 Try not to miss upcoming classes.`

        });

    }


    if (average >= 85) {

        list.push({

            type: "success",

            icon: "🏆",

            title:
                "Maintain your momentum",

            text:
                `You're averaging
                 ${average.toFixed(1)}%.
                 Focus on consistency rather than
                 last-minute preparation.`

        });

    } else if (average >= 70) {

        list.push({

            type: "success",

            icon: "📈",

            title:
                "Aim for the next level",

            text:
                `You're at
                 ${average.toFixed(1)}%.
                 Improving your two weakest subjects
                 can raise your overall average.`

        });

    } else {

        list.push({

            type: "warning",

            icon: "🎯",

            title:
                "Build a consistent study routine",

            text:
                "Focus on regular revision instead of studying only before examinations."

        });

    }


    // Best subject recommendation

    if (best.percentage >= 85) {

        list.push({

            type: "success",

            icon: "⭐",

            title:
                `${best.name} is your strongest subject`,

            text:
                `You're performing at
                 ${best.percentage}%.
                 Use the study techniques that work
                 for this subject elsewhere too.`

        });

    }


    recommendations.innerHTML =
        list
            .map(item => `

                <div class="recommendation ${item.type}">

                    <div class="recommendation-icon">
                        ${item.icon}
                    </div>

                    <div>

                        <strong>
                            ${escapeHTML(item.title)}
                        </strong>

                        <p>
                            ${escapeHTML(item.text)}
                        </p>

                    </div>

                </div>

            `)
            .join("");

}


// ---------------------------------------------------------
// PERFORMANCE HELPERS
// ---------------------------------------------------------

function getPerformanceClass(score) {

    if (score >= 85) {
        return "good";
    }

    if (score >= 70) {
        return "average";
    }

    return "low";

}


function getPerformanceLabel(score) {

    if (score >= 85) {
        return "Excellent";
    }

    if (score >= 70) {
        return "Good";
    }

    if (score >= 50) {
        return "Needs Improvement";
    }

    return "Poor";

}


function getAttendanceClass(attendance) {

    if (attendance >= 85) {
        return "attendance-good";
    }

    if (attendance >= 75) {
        return "attendance-warning";
    }

    return "attendance-danger";

}


function updateAverageStatus(average) {

    if (average >= 85) {

        averageStatus.textContent =
            "Excellent performance";

    } else if (average >= 70) {

        averageStatus.textContent =
            "Good performance";

    } else {

        averageStatus.textContent =
            "Needs improvement";

    }

}


function updateAttendanceStatus(attendance) {

    if (attendance >= 85) {

        attendanceStatus.textContent =
            "Excellent attendance";

    } else if (attendance >= 75) {

        attendanceStatus.textContent =
            "Attendance is acceptable";

    } else {

        attendanceStatus.textContent =
            "Below 75% threshold";

    }

}


// ---------------------------------------------------------
// STUDENT PROFILE
// ---------------------------------------------------------

function saveStudentProfile() {

    const name =
        document.getElementById("studentName")
            .value
            .trim();

    const roll =
        document.getElementById("studentRoll")
            .value
            .trim();

    const semester =
        document.getElementById("studentSemester")
            .value;


    if (!name) {

        showToast("Please enter your name.");

        return;

    }


    studentProfile = {

        name,

        roll,

        semester

    };


    localStorage.setItem(
        "studentProfile",
        JSON.stringify(studentProfile)
    );


    updateStudentDisplay();

    showToast("Profile saved successfully.");

}


function loadStudentProfile() {

    document.getElementById("studentName").value =
        studentProfile.name || "";

    document.getElementById("studentRoll").value =
        studentProfile.roll || "";

    document.getElementById("studentSemester").value =
        studentProfile.semester || "";


    updateStudentDisplay();

}


function updateStudentDisplay() {

    const name =
        studentProfile.name || "Student";


    document.getElementById("sidebarName")
        .textContent = name;


    document.getElementById("sidebarAvatar")
        .textContent =
            name.charAt(0).toUpperCase();

}


// ---------------------------------------------------------
// TOAST
// ---------------------------------------------------------

function showToast(message) {

    const existingToast =
        document.querySelector(".toast");

    if (existingToast) {
        existingToast.remove();
    }


    const toast =
        document.createElement("div");


    toast.className = "toast";

    toast.textContent = message;


    document.body.appendChild(toast);


    setTimeout(() => {

        toast.remove();

    }, 2500);

}


// ---------------------------------------------------------
// SECURITY / HTML ESCAPING
// ---------------------------------------------------------

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


// ---------------------------------------------------------
// SHORTEN LONG SUBJECT NAMES
// ---------------------------------------------------------

function shortenSubjectName(name) {

    if (name.length <= 18) {
        return name;
    }

    return name.substring(0, 16) + "...";

}