/* MediSetu — illustrative demo catalogue (sample profiles, not real clinicians) */
window.MS_DATA = {
  doctors: [
    {
      id:'dr-ananya-sharma', name:'Dr. Ananya Sharma', initials:'AS', color:'#0053A6',
      specialty:'Cardiology', institute:'AIIMS New Delhi', degree:'MBBS, DM (Cardiology)',
      experience:14, rating:4.9, consults:2840, feeVideo:699, feeChat:399,
      modes:['video','chat'], available:'Today, 4:00 PM – 8:00 PM',
      languages:'English, Hindi', hospital:'AIIMS New Delhi · Cardiologist',
      about:'Consultant Cardiologist trained at AIIMS New Delhi with special interest in preventive cardiology, hypertension, arrhythmias and post-COVID cardiac care. Focuses on clear, evidence-based treatment plans that patients can actually follow at home.',
      education:['DM Cardiology — AIIMS New Delhi','MBBS — Maulana Azad Medical College','Fellow, European Society of Cardiology'],
      expertise:['Heart checkup & ECG review','High BP & cholesterol','Chest pain evaluation','Heart failure follow-up'],
      reviews:[
        {name:'Rohit M.',stars:5,text:'Explained my ECG and medicines in simple Hindi. Prescription and medicines arrived the next morning.'},
        {name:'Priya K.',stars:5,text:'Very patient on the video call. Follow-up chat was included and genuinely helpful.'}
      ]
    },
    {
      id:'dr-rajesh-verma', name:'Dr. Rajesh Verma', initials:'RV', color:'#0E7C86',
      specialty:'General Medicine', institute:'AIIMS Bhopal', degree:'MBBS, MD (Internal Medicine)',
      experience:18, rating:4.9, consults:4120, feeVideo:499, feeChat:299,
      modes:['video','chat'], available:'Today, 10:00 AM – 2:00 PM',
      languages:'Hindi, English', hospital:'AIIMS Bhopal · Internal Medicine',
      about:'Internal Medicine specialist with 18 years of experience managing fever, diabetes, thyroid, infections and routine health checkups. Known for careful diagnosis and practical, affordable prescriptions.',
      education:['MD Internal Medicine — AIIMS Bhopal','MBBS — King George’s Medical University'],
      expertise:['Fever, cold & infection','Diabetes & thyroid','Full-body health checkup','Chronic disease follow-up'],
      reviews:[
        {name:'Sunita D.',stars:5,text:'Best doctor for regular checkups. Gave a complete diet and medicine plan on chat.'},
        {name:'Amit S.',stars:5,text:'Booked lab test through the app on his advice. Everything was smooth.'}
      ]
    },
    {
      id:'dr-meera-nair', name:'Dr. Meera Nair', initials:'MN', color:'#6D4BC4',
      specialty:'Pediatrics', institute:'AIIMS Jodhpur', degree:'MBBS, MD (Pediatrics)',
      experience:11, rating:4.8, consults:2310, feeVideo:549, feeChat:349,
      modes:['video','chat'], available:'Today, 5:30 PM – 9:00 PM',
      languages:'English, Hindi, Malayalam', hospital:'AIIMS Jodhpur · Child Specialist',
      about:'Pediatrician caring for newborns to teenagers. Specialises in childhood fevers, nutrition, vaccination schedules and growth monitoring, with a calm, parent-friendly consultation style.',
      education:['MD Pediatrics — AIIMS Jodhpur','MBBS — Government Medical College, Thiruvananthapuram'],
      expertise:['Child fever & cough','Newborn care','Vaccination guidance','Growth & nutrition'],
      reviews:[
        {name:'Neha P.',stars:5,text:'My 2-year-old was comfortable throughout the video call. Very reassuring.'},
        {name:'Karan J.',stars:5,text:'Quick chat reply at midnight when my child had fever. Lifesaver.'}
      ]
    },
    {
      id:'dr-vikram-singh', name:'Dr. Vikram Singh', initials:'VS', color:'#B45309',
      specialty:'Orthopedics', institute:'AIIMS Rishikesh', degree:'MBBS, MS (Orthopedics)',
      experience:16, rating:4.8, consults:1980, feeVideo:649, feeChat:399,
      modes:['video','chat'], available:'Tomorrow, 9:00 AM – 1:00 PM',
      languages:'Hindi, English', hospital:'AIIMS Rishikesh · Orthopedic Surgeon',
      about:'Orthopedic consultant specialising in back pain, knee problems, sports injuries and fracture follow-up. Helps patients decide when home physiotherapy is enough and when an in-person trauma centre visit is needed.',
      education:['MS Orthopedics — AIIMS Rishikesh','MBBS — SMS Medical College, Jaipur'],
      expertise:['Back & neck pain','Knee & joint pain','Sports injury','Fracture & trauma follow-up'],
      reviews:[
        {name:'Deepak R.',stars:5,text:'His exercises fixed my back pain in 3 weeks without unnecessary surgery.'},
        {name:'Meena T.',stars:4,text:'Clear guidance on X-ray and physiotherapy. Medicine delivery was quick.'}
      ]
    },
    {
      id:'dr-kavita-iyer', name:'Dr. Kavita Iyer', initials:'KI', color:'#0F9D58',
      specialty:'Dermatology', institute:'AIIMS New Delhi', degree:'MBBS, MD (Dermatology)',
      experience:10, rating:4.9, consults:3250, feeVideo:599, feeChat:349,
      modes:['video','chat'], available:'Today, 3:00 PM – 7:00 PM',
      languages:'English, Hindi, Tamil', hospital:'AIIMS New Delhi · Skin Specialist',
      about:'Dermatologist treating acne, eczema, hair loss, fungal infections and allergic skin conditions. Uses photo-based review on chat and video for accurate, step-by-step skincare plans.',
      education:['MD Dermatology — AIIMS New Delhi','MBBS — Madras Medical College'],
      expertise:['Acne & pigmentation','Hair fall','Eczema & allergy','Fungal skin infection'],
      reviews:[
        {name:'Anjali V.',stars:5,text:'Shared photos on chat and got a precise prescription in 10 minutes.'},
        {name:'Rahul B.',stars:5,text:'No unnecessary creams, only what actually worked.'}
      ]
    },
    {
      id:'dr-siddharth-gupta', name:'Dr. Siddharth Gupta', initials:'SG', color:'#D93025',
      specialty:'Emergency & Trauma', institute:'AIIMS Patna', degree:'MBBS, MD (Emergency Medicine)',
      experience:13, rating:4.8, consults:1720, feeVideo:749, feeChat:449,
      modes:['video','chat'], available:'24×7 On-call triage',
      languages:'Hindi, English', hospital:'AIIMS Patna · Emergency Medicine',
      about:'Emergency physician who triages urgent symptoms online and connects patients to our partnered trauma centres and diagnostic labs when immediate in-person care is required.',
      education:['MD Emergency Medicine — AIIMS Patna','MBBS — Patna Medical College'],
      expertise:['Urgent symptom triage','Trauma centre referral','Post-accident follow-up','Emergency health advice'],
      reviews:[
        {name:'Vivek A.',stars:5,text:'Told us immediately to go to the trauma partner and arranged the contact. Very prompt.'}
      ]
    },
    {
      id:'dr-neha-kapoor', name:'Dr. Neha Kapoor', initials:'NK', color:'#C0267A',
      specialty:'Gynecology', institute:'PGIMER Chandigarh', degree:'MBBS, MS (Obstetrics & Gynaecology)',
      experience:12, rating:4.9, consults:2890, feeVideo:649, feeChat:399,
      modes:['video','chat'], available:'Today, 11:00 AM – 3:00 PM',
      languages:'Hindi, English', hospital:'PGIMER Chandigarh · Women’s Health',
      about:'Women’s health specialist offering private, respectful consultations on menstrual health, PCOS, pregnancy guidance and routine screenings.',
      education:['MS Obs & Gynae — PGIMER Chandigarh','MBBS — Lady Hardinge Medical College'],
      expertise:['PCOS & hormonal care','Pregnancy guidance','Menstrual health','Routine screening advice'],
      reviews:[
        {name:'Pooja S.',stars:5,text:'Very supportive and private. The chat option made it easy to ask everything.'}
      ]
    },
    {
      id:'dr-arjun-mehta', name:'Dr. Arjun Mehta', initials:'AM', color:'#0369A1',
      specialty:'Neurology', institute:'CMC Vellore', degree:'MBBS, DM (Neurology)',
      experience:15, rating:4.8, consults:1540, feeVideo:799, feeChat:499,
      modes:['video','chat'], available:'Tomorrow, 2:00 PM – 6:00 PM',
      languages:'English, Hindi', hospital:'CMC Vellore · Neurologist',
      about:'Neurologist specialising in headache & migraine, vertigo, sleep disorders and nerve-related symptoms, with emphasis on proper investigation before medication.',
      education:['DM Neurology — CMC Vellore','MBBS — Grant Medical College, Mumbai'],
      expertise:['Migraine & headache','Vertigo & balance','Sleep disorders','Numbness & nerve pain'],
      reviews:[
        {name:'Sanjay L.',stars:5,text:'Finally got a migraine plan that works. Ordered the prescribed medicines directly.'}
      ]
    }
  ],

  medicines: [
    {id:'m1', name:'Paracetamol 650 mg', brand:'Calpol / Dolo 650', cat:'Fever & Pain', pack:'Strip of 15 tablets', price:32, mrp:38, icon:'💊', rx:false, desc:'For fever and mild to moderate pain. Take as advised by your doctor.'},
    {id:'m2', name:'Amoxicillin 500 mg', brand:'Amoxil 500', cat:'Antibiotics', pack:'Strip of 10 capsules', price:118, mrp:135, icon:'💊', rx:true, desc:'Prescription antibiotic. Complete the full course prescribed by your doctor.'},
    {id:'m3', name:'Azithromycin 500 mg', brand:'Azithral 500', cat:'Antibiotics', pack:'Strip of 5 tablets', price:132, mrp:152, icon:'💊', rx:true, desc:'Prescription antibiotic for bacterial infections.'},
    {id:'m4', name:'Pantoprazole 40 mg', brand:'Pan 40', cat:'Stomach Care', pack:'Strip of 15 tablets', price:142, mrp:165, icon:'🧪', rx:true, desc:'For acidity and acid reflux. Best taken before breakfast.'},
    {id:'m5', name:'Metformin 500 mg', brand:'Glycomet 500', cat:'Diabetes', pack:'Strip of 20 tablets', price:48, mrp:56, icon:'💊', rx:true, desc:'Blood sugar management. Follow your doctor’s dosage and diet plan.'},
    {id:'m6', name:'Telmisartan 40 mg', brand:'Telma 40', cat:'Heart & BP', pack:'Strip of 15 tablets', price:189, mrp:215, icon:'❤️', rx:true, desc:'For high blood pressure. Do not stop without consulting your doctor.'},
    {id:'m7', name:'Atorvastatin 10 mg', brand:'Atorva 10', cat:'Heart & BP', pack:'Strip of 15 tablets', price:96, mrp:112, icon:'❤️', rx:true, desc:'For cholesterol management, usually taken at night.'},
    {id:'m8', name:'Cetirizine 10 mg', brand:'Cetzine', cat:'Allergy', pack:'Strip of 10 tablets', price:36, mrp:42, icon:'🌿', rx:false, desc:'Relief from allergy, sneezing and itching.'},
    {id:'m9', name:'Vitamin D3 60K', brand:'Uprise D3', cat:'Vitamins', pack:'Pack of 4 capsules', price:124, mrp:148, icon:'☀️', rx:false, desc:'Weekly vitamin D supplement as advised.'},
    {id:'m10', name:'Iron + Folic Acid', brand:'Orofer XT', cat:'Vitamins', pack:'Strip of 10 tablets', price:128, mrp:149, icon:'🍊', rx:false, desc:'For iron deficiency and overall weakness.'},
    {id:'m11', name:'ORS Powder', brand:'Electral', cat:'Stomach Care', pack:'Pack of 21 sachets', price:78, mrp:92, icon:'🥤', rx:false, desc:'Oral rehydration salts for dehydration and loose motions.'},
    {id:'m12', name:'Diclofenac Gel', brand:'Voveran Emulgel', cat:'Fever & Pain', pack:'30 g tube', price:118, mrp:136, icon:'🧴', rx:false, desc:'Topical pain relief for joint and muscle pain.'}
  ],

  tests: [
    {id:'t1', name:'Full Body Checkup (Advanced)', cat:'Health Packages', tests:'82 parameters · CBC, Lipid, Liver, Kidney, Thyroid, HBfA1c, Vitamin D', price:1499, mrp:2999, time:'Reports in 24 hrs', icon:'🩺', popular:true},
    {id:'t2', name:'Complete Blood Count (CBC)', cat:'Blood Tests', tests:'24 parameters · Haemoglobin, WBC, Platelets', price:299, mrp:450, time:'Reports in 6 hrs', icon:'🩸'},
    {id:'t3', name:'Thyroid Profile (T3, T4, TSH)', cat:'Blood Tests', tests:'3 parameters', price:399, mrp:600, time:'Reports in 12 hrs', icon:'🧬'},
    {id:'t4', name:'HbA1c (Diabetes Check)', cat:'Blood Tests', tests:'3-month average blood sugar', price:449, mrp:650, time:'Reports in 12 hrs', icon:'📈'},
    {id:'t5', name:'Lipid Profile (Cholesterol)', cat:'Blood Tests', tests:'8 parameters · HDL, LDL, Triglycerides', price:499, mrp:750, time:'Reports in 12 hrs', icon:'❤️'},
    {id:'t6', name:'Vitamin D & B12 Combo', cat:'Vitamins', tests:'2 parameters', price:899, mrp:1400, time:'Reports in 24 hrs', icon:'☀️'},
    {id:'t7', name:'Chest X-Ray (Digital)', cat:'Imaging', tests:'PA view · with radiologist report', price:450, mrp:650, time:'Reports in 4 hrs', icon:'🫁'},
    {id:'t8', name:'ECG + Cardiology Screening', cat:'Imaging', tests:'12-lead ECG + doctor review', price:599, mrp:900, time:'Reports in 2 hrs', icon:'⚡'},
    {id:'t9', name:'Ultrasound Abdomen', cat:'Imaging', tests:'Full abdominal scan + report', price:999, mrp:1500, time:'Reports in 6 hrs', icon:'📷'},
    {id:'t10', name:'Women’s Health Package', cat:'Health Packages', tests:'56 parameters · CBC, Thyroid, Iron, Vitamin D, Calcium', price:1299, mrp:2499, time:'Reports in 24 hrs', icon:'🌸'}
  ],

  diagnosticsPartners: [
    {name:'Dr. Lal PathLabs', type:'Diagnostic Chain', icon:'🧪', detail:'Home sample collection & 2,500+ tests'},
    {name:'SRL Diagnostics', type:'Diagnostic Chain', icon:'🔬', detail:'NABL-accredited labs across India'},
    {name:'Metropolis Healthcare', type:'Diagnostic Chain', icon:'🧫', detail:'Home collection & digital reports'},
    {name:'Pathkind Labs', type:'Diagnostic Chain', icon:'📋', detail:'Same-day reports in major cities'},
    {name:'Apollo 24|7 Diagnostics', type:'Diagnostic + Trauma', icon:'🏥', detail:' Imaging, labs & emergency care'},
    {name:'Max Healthcare Trauma', type:'Trauma & Emergency', icon:'🚑', detail:'24×7 emergency & accident care'},
    {name:'Fortis Emergency Network', type:'Trauma & Emergency', icon:'⛑️', detail:'Trauma bays & ambulance support'},
    {name:'AIIMS Emergency Helpline', type:'Trauma & Emergency', icon:'🚨', detail:'Critical care guidance & referral'}
  ],

  slots: ['09:00 AM','10:00 AM','11:00 AM','12:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM','07:00 PM','08:00 PM','09:00 PM']
};
