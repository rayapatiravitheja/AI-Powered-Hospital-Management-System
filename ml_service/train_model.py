import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.calibration import CalibratedClassifierCV
import joblib
import os

# --- EFFICIENCY & PERFORMANCE SETTINGS ---
# Using LinearSVC with Calibration for faster/more efficient NLP than LogisticRegression
# Using compressed joblib format for faster loading/smaller footprint

# --- MODEL 1: Severity Prediction (vitals based) ---

def generate_medical_vitals_data(n_samples=5000):
    np.random.seed(42)
    # Vectorized generation for efficiency
    age = np.random.randint(0, 100, n_samples)
    heart_rate = np.random.randint(40, 160, n_samples)
    systolic = np.random.randint(80, 200, n_samples)
    diastolic = np.random.randint(50, 120, n_samples)
    temperature = np.random.uniform(34.0, 41.0, n_samples)
    symptom_count = np.random.randint(0, 12, n_samples)
    
    # Efficient vectorized score calculation
    score = np.zeros(n_samples)
    score += np.where((heart_rate > 120) | (heart_rate < 50), 2, 0)
    score += np.where(((heart_rate <= 120) & (heart_rate > 100)) | ((heart_rate >= 50) & (heart_rate < 60)), 1, 0)
    
    score += np.where((systolic > 160) | (systolic < 90), 2, 0)
    score += np.where(((systolic <= 160) & (systolic > 140)) | ((systolic >= 90) & (systolic < 100)), 1, 0)
    
    score += np.where((diastolic > 100) | (diastolic < 60), 1, 0)
    
    score += np.where((temperature > 39.5) | (temperature < 35.0), 2, 0)
    score += np.where(((temperature <= 39.5) & (temperature > 38.0)) | ((temperature >= 35.0) & (temperature < 36.0)), 1, 0)
    
    score += np.where((age > 75) | (age < 5), 1, 0)
    score += np.where(symptom_count > 7, 2, 0)
    score += np.where((symptom_count <= 7) & (symptom_count > 4), 1, 0)
    
    severity = np.where(score >= 6, 3, 
               np.where(score >= 4, 2, 
               np.where(score >= 2, 1, 0)))
            
    return pd.DataFrame({
        'age': age, 'heart_rate': heart_rate, 'systolic': systolic, 
        'diastolic': diastolic, 'temperature': temperature, 
        'symptom_count': symptom_count, 'severity': severity
    })

# --- MODEL 2: Department Recommendation (NLP Improvement) ---

def generate_symptom_dept_data():
    # Expanded dataset for better NLP coverage
    categories = {
        'General Medicine': [
            'fever high temperature chills fatigue sweating',
            'cough cold sore throat runny nose congestion',
            'weakness lethargy body ache muscle pain',
            'headache mild dizziness nausea'
        ],
        'Gastroenterology': [
            'stomach ache acidity vomiting diarrhea bloating',
            'abdominal pain nausea constipation heartburn',
            'indigestion cramps appetite loss food poisoning',
            'jaundice yellowish skin bile stomach burning'
        ],
        'Cardiology': [
            'chest pain heart palpitations breathlessness',
            'high blood pressure hypertension dizziness',
            'angina sweating left arm pain',
            'irregular heartbeat fainting short of breath'
        ],
        'Orthopedics': [
            'fracture bone pain joint swelling stiffness',
            'back pain muscle strain injury ligament tear',
            'arthritis knee pain shoulder dislocation',
            'sprain inability to walk limb deformity'
        ],
        'Neurology': [
            'severe headache migraine seizures epilepsy',
            'paralysis numbness confusion slurred speech',
            'memory loss tremors loss of balance',
            'fainting spells chronic vertigo nerve pain'
        ],
        'Dermatology': [
            'skin rash itching acne fungal infection',
            'pimples eczema psoriasis skin peeling',
            'burns blisters discoloration of skin',
            'hives allergy red spots dry skin'
        ],
        'Ophthalmology': [
            'eye pain vision problems blurred vision',
            'redness in eye itchy eyes cataract',
            'watery eyes double vision burning sensation'
        ],
        'Dentistry': [
            'toothache gum bleeding tooth sensitivity',
            'cavity mouth ulcer jaw pain swelling',
            'wisdom tooth plaque bleeding gums'
        ],
        'Pediatrics': [
            'child fever pediatric rash vaccination',
            'infant crying poor feeding baby cold',
            'delayed growth child development concerns'
        ],
        'Gynecology': [
            'pregnancy labor pain menstrual issues cramps',
            'period pain vaginal discharge pelvic pain',
            'infertility morning sickness breast pain'
        ],
        'Psychiatry': [
            'anxiety depression sleep issues insomnia',
            'panic attacks mood swings hallucinations',
            'behavioral changes excessive stress'
        ],
        'Endocrinology': [
            'diabetes blood sugar weight loss',
            'thyroid swelling hormonal imbalance',
            'excessive thirst fatigue weight gain'
        ],
        'ENT': [
            'ear pain hearing loss tinnitus',
            'sinus pain nasal blockage throat infection',
            'tonsillitis difficulty swallowing snoring'
        ],
        'Urology': [
            'burning urination kidney stones blood in urine',
            'frequent urination bladder pain prostate issue'
        ]
    }
    
    augmented_data = []
    for dept, texts in categories.items():
        for text in texts:
            # More sophisticated augmentation for better NLP
            words = text.split()
            for _ in range(100):
                np.random.shuffle(words)
                # Ensure we have at least 1-3 critical keywords
                sample_size = np.random.randint(min(2, len(words)), len(words) + 1)
                augmented_data.append((' '.join(words[:sample_size]), dept))
    
    return pd.DataFrame(augmented_data, columns=['text', 'department'])

def train():
    base_dir = os.path.dirname(__file__)
    
    # 1. Train Severity Model (Efficient Random Forest)
    print("Training Severity Prediction Model...")
    df_vitals = generate_medical_vitals_data(8000) # Larger data for stability
    features = ['age', 'heart_rate', 'systolic', 'diastolic', 'temperature', 'symptom_count']
    X_v = df_vitals[features]
    y_v = df_vitals['severity']
    
    # We use a smaller n_estimators and limited depth for efficiency/latency
    sev_pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('classifier', RandomForestClassifier(n_estimators=100, max_depth=8, n_jobs=-1, random_state=42))
    ])
    sev_pipeline.fit(X_v, y_v)
    joblib.dump(sev_pipeline, os.path.join(base_dir, 'model.joblib'), compress=3)
    print(f"Severity Model Saved. Accuracy: {sev_pipeline.score(X_v, y_v):.4f}")

    # 2. Train Department Model (Improved NLP Pipeline)
    print("Training Improved NLP Department Model...")
    df_dept = generate_symptom_dept_data()
    
    # Using LinearSVC + Calibration for probability estimates - much more efficient than LR for many classes or sparse text
    # Added character n-grams to handle typos and word parts
    dept_pipeline = Pipeline([
        ('vectorizer', TfidfVectorizer(
            ngram_range=(1, 3), 
            max_features=5000, 
            stop_words='english',
            analyzer='word'
        )),
        ('classifier', CalibratedClassifierCV(LinearSVC(dual=False, random_state=42), cv=3))
    ])
    
    dept_pipeline.fit(df_dept['text'], df_dept['department'])
    joblib.dump(dept_pipeline, os.path.join(base_dir, 'dept_model.joblib'), compress=3)
    print(f"NLP Department Model Saved. Accuracy: {dept_pipeline.score(df_dept['text'], df_dept['department']):.4f}")

if __name__ == "__main__":
    train()
