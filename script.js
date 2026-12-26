// StudentHub final project: data, DOM updates, events and localStorage.
const KEY = "studentHubFinalStudents";
let students = JSON.parse(localStorage.getItem(KEY)) || [
  {id:1,name:"Aarav Patel",roll:"CSE101",course:"B.Tech CSE",marks:88},
  {id:2,name:"Meera Das",roll:"CSE102",course:"B.Tech CSE (AI/ML)",marks:94},
  {id:3,name:"Kabir Singh",roll:"CSE103",course:"BCA",marks:76}
];
let nextId = students.length ? Math.max(...students.map(s=>s.id))+1 : 1;
const $ = id => document.getElementById(id);
const form = $("studentForm");
const fields = {name:$("studentName"),roll:$("rollNumber"),course:$("course"),marks:$("marks"),edit:$("editId")};

function grade(m){return m>=90?"A+":m>=80?"A":m>=70?"B":m>=60?"C":m>=50?"D":"F";}
function safe(text){return String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
function persist(){localStorage.setItem(KEY,JSON.stringify(students));}
function dashboard(){
  $("totalCount").textContent=students.length;
  const avg=students.length?students.reduce((sum,s)=>sum+Number(s.marks),0)/students.length:0;
  $("averageMarks").textContent=avg.toFixed(1)+"%";
  const top=[...students].sort((a,b)=>b.marks-a.marks)[0];
  $("topStudent").textContent=top?top.name.split(" ")[0]:"—";
}
function visibleRecords(){
  const q=$("searchInput").value.trim().toLowerCase();
  const rows=students.filter(s=>[s.name,s.roll,s.course].some(v=>v.toLowerCase().includes(q)));
  const sort=$("sortSelect").value;
  if(sort==="name") rows.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sort==="high") rows.sort((a,b)=>b.marks-a.marks);
  else if(sort==="low") rows.sort((a,b)=>a.marks-b.marks);
  else rows.sort((a,b)=>b.id-a.id);
  return rows;
}
function render(){
  const rows=visibleRecords(); $("studentTable").innerHTML="";
  rows.forEach(s=>{
    const tr=document.createElement("tr");
    tr.innerHTML=`<td><span class="person">${safe(s.name)}</span><span class="sub">Student profile</span></td><td>${safe(s.roll)}</td><td>${safe(s.course)}</td><td>${s.marks}%</td><td><span class="grade">${grade(Number(s.marks))}</span></td><td><button class="action" data-action="edit" data-id="${s.id}">Edit</button><button class="action delete" data-action="delete" data-id="${s.id}">Delete</button></td>`;
    $("studentTable").appendChild(tr);
  });
  $("emptyState").classList.toggle("hidden",rows.length!==0);
  $("resultCount").textContent=`${rows.length} of ${students.length} records`;
  dashboard();
}
function resetForm(){
  form.reset();fields.edit.value="";$("formTitle").textContent="Add a student";
  $("saveBtn").textContent="Save student";$("cancelBtn").classList.add("hidden");
}
form.addEventListener("submit",e=>{
  e.preventDefault();
  const name=fields.name.value.trim(),roll=fields.roll.value.trim().toUpperCase();
  const course=fields.course.value,marks=Number(fields.marks.value),editId=Number(fields.edit.value);
  if(!name||!roll||!course||fields.marks.value===""){ $("formMessage").textContent="Please complete all fields.";return;}
  if(!Number.isFinite(marks)||marks<0||marks>100){$("formMessage").textContent="Marks must be between 0 and 100.";return;}
  if(students.some(s=>s.roll.toLowerCase()===roll.toLowerCase()&&s.id!==editId)){$("formMessage").textContent="Roll number already exists.";return;}
  if(editId){students=students.map(s=>s.id===editId?{...s,name,roll,course,marks}:s);$("formMessage").textContent="Student updated successfully.";}
  else{students.push({id:nextId++,name,roll,course,marks});$("formMessage").textContent="Student added successfully.";}
  persist();resetForm();render();
});
$("studentTable").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-action]");if(!btn)return;
  const id=Number(btn.dataset.id),student=students.find(s=>s.id===id);if(!student)return;
  if(btn.dataset.action==="edit"){
    fields.name.value=student.name;fields.roll.value=student.roll;fields.course.value=student.course;
    fields.marks.value=student.marks;fields.edit.value=student.id;
    $("formTitle").textContent="Edit student";$("saveBtn").textContent="Update student";
    $("cancelBtn").classList.remove("hidden");$("formMessage").textContent="Update the details and save.";
    window.location.hash="add-student";fields.name.focus();
  }else if(confirm(`Delete ${student.name}'s record?`)){
    students=students.filter(s=>s.id!==id);persist();render();$("formMessage").textContent="Student deleted.";
    if(Number(fields.edit.value)===id)resetForm();
  }
});
$("cancelBtn").addEventListener("click",()=>{resetForm();$("formMessage").textContent="Edit cancelled.";});
$("searchInput").addEventListener("input",render);
$("sortSelect").addEventListener("change",render);
fields.marks.addEventListener("input",()=>fields.marks.setCustomValidity(fields.marks.value!==""&&(Number(fields.marks.value)<0||Number(fields.marks.value)>100)?"Enter marks from 0 to 100.":""));
render();
