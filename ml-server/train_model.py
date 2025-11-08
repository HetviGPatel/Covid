import os
import time
import numpy as np
import pandas as pd
import requests
from requests.adapters import HTTPAdapter, Retry
from io import BytesIO
from PIL import Image, UnidentifiedImageError
from sklearn.model_selection import train_test_split 
import tensorflow as tf 
from tensorflow.keras.models import Sequential 
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense 
from tensorflow.keras.utils import to_categorical


# === Constants ===
BASE_RAW_ROOT = "https://raw.githubusercontent.com/ieee8023/covid-chestxray-dataset/master/" 
BASE_IMAGES_URL = BASE_RAW_ROOT + "images/"  
IMG_SIZE = (64, 64)    
CACHE_DIR = "/content/covid_images" 
os.makedirs(CACHE_DIR, exist_ok=True) 


# === Setup requests session with retries === 
session = requests.Session()
retries = Retry(total=3, backoff_factor=0.5, status_forcelist=[429, 500, 502, 503, 504])
session.mount("https://", HTTPAdapter(max_retries=retries))

# === Load Metadata (local or from GitHub raw) ===
local_meta = "/content/drive/MyDrive/Colab Notebooks/metadata.csv"
if os.path.exists(local_meta):
    metadata = pd.read_csv(local_meta)
    print("Loaded metadata from local path.")
else:
    meta_url = BASE_RAW_ROOT + "metadata.csv"
    print(f"Local metadata not found — fetching from {meta_url}")
    r = session.get(meta_url, timeout=15)
    r.raise_for_status()
    metadata = pd.read_csv(BytesIO(r.content))
    print("Loaded metadata from GitHub raw.")

# Make sure filename and finding columns exist
if 'filename' not in metadata.columns or 'finding' not in metadata.columns:
    raise ValueError("Expected columns 'filename' and 'finding' in metadata CSV.")

# === Filter only COVID-19 and Normal images ===
metadata['finding'] = metadata['finding'].astype(str)
covid_entries = metadata[metadata['finding'].str.lower().str.contains('covid')]
normal_entries = metadata[metadata['finding'].str.lower().str.contains('no finding|normal|clear|no_findings|no findings')]

# === Limit to N images per class for a quick test ===
N_PER_CLASS = 50
covid_entries = covid_entries.head(N_PER_CLASS)
normal_entries = normal_entries.head(N_PER_CLASS)

# === Helper to construct the correct URL ===
def make_raw_url(filename):
    filename = str(filename).strip()
    if filename.startswith("http://") or filename.startswith("https://"):
        return filename
    # if filename already contains 'images/' (the repo stores some as 'images/<name>')
    if filename.startswith("images/"):
        return BASE_RAW_ROOT + filename  # raw root + images/...
    # otherwise assume it's just the basename and append to images URL
    return BASE_IMAGES_URL + filename

# === Image loader with caching ===
def load_image_cached(filename, img_size=IMG_SIZE):
    fname = os.path.basename(str(filename))
    local_path = os.path.join(CACHE_DIR, fname)
    # use cached copy if exists
    if os.path.exists(local_path):
        try:
            img = Image.open(local_path).convert('L')  # grayscale; change to 'RGB' if needed
            img = img.resize(img_size)
            arr = np.array(img).reshape(img_size[0], img_size[1], 1) / 255.0
            return arr
        except UnidentifiedImageError:
            os.remove(local_path)  # corrupted cache -> remove and redownload

    url = make_raw_url(filename)
    try:
        r = session.get(url, timeout=12)
        r.raise_for_status()
        img = Image.open(BytesIO(r.content)).convert('L')  # use 'RGB' for color
        img = img.resize(img_size)
        img.save(local_path)  # cache for later runs
        arr = np.array(img).reshape(img_size[0], img_size[1], 1) / 255.0
        return arr
    except Exception as e:
        print(f"⚠ Could not load {filename} from {url}: {e}")
        return None

# === Prepare dataset ===
images = []
labels = []

for _, row in covid_entries.iterrows():
    img = load_image_cached(row['filename'])
    if img is not None:
        images.append(img)
        labels.append(1)

for _, row in normal_entries.iterrows():
    img = load_image_cached(row['filename'])
    if img is not None:
        images.append(img)
        labels.append(0)

# === Convert to arrays ===
X = np.array(images)
y = to_categorical(labels, num_classes=2)

print(f"✅ Loaded {len(X)} images (covid={sum(labels)}, normal={len(labels)-sum(labels)})")

# === Train/test split ===
if len(X) < 2:
    raise RuntimeError("Not enough data to split. Add more images.")

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# === Build Model ===
def build_model():
    model = Sequential([
        Conv2D(16, (3, 3), activation='relu', input_shape=(IMG_SIZE[0], IMG_SIZE[1], 1)),
        MaxPooling2D(2, 2),
        Conv2D(32, (3, 3), activation='relu'),
        MaxPooling2D(2, 2),
        Flatten(),
        Dense(64, activation='relu'),
        Dense(2, activation='softmax')
    ])
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    return model

# === Train ===
model = build_model()
print("🎯 Training model...")
model.fit(X_train, y_train, epochs=5, verbose=1)

# === Evaluate ===
train_loss, train_acc = model.evaluate(X_train, y_train, verbose=0)
test_loss, test_acc = model.evaluate(X_test, y_test, verbose=0)

print(f"✅ Training Accuracy: {train_acc * 100:.2f}%")
print(f"📊 Test Accuracy: {test_acc * 100:.2f}%")

# === Save Model ===
os.makedirs("model", exist_ok=True)
model.save("model/xray_cnn_model.h5")
print("✅ Model saved as 'model/xray_cnn_model.h5'")