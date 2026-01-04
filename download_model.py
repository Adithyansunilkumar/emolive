import os
import urllib.request

def download_file(url, dest_path):
    print(f"Downloading {url} to {dest_path}...")
    try:
        urllib.request.urlretrieve(url, dest_path)
        print("Download complete!")
    except Exception as e:
        print(f"Error downloading {url}: {e}")

def main():
    models_dir = "models"
    if not os.path.exists(models_dir):
        os.makedirs(models_dir)

    # TFLite Emotion Model
    # Try multiple sources
    model_urls = [
        "https://github.com/vicksam/fer-model/raw/master/model/model.tflite",
        "https://raw.githubusercontent.com/shubham0204/Face-Emotion-Recognition-TFLite/master/app/src/main/assets/model.tflite",
    ]
    model_path = os.path.join(models_dir, "model.tflite")
    
    if not os.path.exists(model_path):
        for url in model_urls:
            print(f"Trying to download from {url}...")
            try:
                urllib.request.urlretrieve(url, model_path)
                print("Download complete!")
                break
            except Exception as e:
                print(f"Failed to download from {url}: {e}")
    else:
        print(f"{model_path} already exists.")

    # Haar Cascade for Face Detection
    cascade_url = "https://raw.githubusercontent.com/opencv/opencv/master/data/haarcascades/haarcascade_frontalface_default.xml"
    cascade_path = os.path.join(models_dir, "haarcascade_frontalface_default.xml")

    if not os.path.exists(cascade_path):
        download_file(cascade_url, cascade_path)
    else:
        print(f"{cascade_path} already exists.")

if __name__ == "__main__":
    main()
