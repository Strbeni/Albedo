from flask import Flask, render_template, request, jsonify
from flask import Flask, render_template, request, jsonify
import os
import uuid
import PIL.Image
import google.generativeai as genai
from google.generativeai import types
import os
import uuid
import requests
from process import process_image

IMGBB_API_KEY = "your_imgbb_api_key" 
app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'uploads'

os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def upload_to_imgbb(image_path):
    """Uploads an image to ImgBB and returns the URL."""
    with open(image_path, "rb") as image_file:
        response = requests.post(
            "https://api.imgbb.com/1/upload",
            data={"key": IMGBB_API_KEY},
            files={"image": image_file}
        )
    
    if response.status_code == 200:
        return response.json()["data"]["url"]
    else:
        return None
@app.route('/')
@app.route('/dashboard')
@app.route('/home')
def mainPage():
    return render_template("index.html")

@app.route('/albedo')
def albedoPage():
    return render_template("albedo.html")

@app.route('/use')
def usagePage():
    return render_template("usage.html")

@app.route('/product')
def blogPage():
    return render_template("blog.html")
@app.route('/shop')
def shopPage():
    return render_template("shop.html")


# Configure Google AI
genai.configure(api_key="YOUR_GOOGLE_API_KEY")

@app.route('/styleai')
def styleAi():
    return render_template("styleai.html")

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')
    image_url = data.get('image_url', None)
    
    try:
        if image_url:
            # Handle image-based recommendation
            image = PIL.Image.open(requests.get(image_url, stream=True).raw)
            response = genai.generate_content(
                model="gemini-2.0-flash",
                contents=[
                    "Based on the image and by taking bodyshape, skintone and everything in consideration. Recommend Clothes type and outfits. and dont use bold this as i am using it in my own website and it doesnt support formatting. keep it short and straight forward. write in 2 to 3 sentences only unless it is mentioned to answer in detail ",
                    image
                ]
            )
        else:
            # Handle text-based chat
            response = genai.generate_content(
                model="gemini-2.0-flash",
                contents=message
            )
        
        return jsonify({
            'response': response.text,
            'success': True
        })
    
    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 500

@app.route('/api/upload', methods=['POST'])
def upload_image():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
        
    file = request.files['image']
    if file.filename == '':
        return jsonify({'error': 'No image selected'}), 400
        
    try:
        # Generate unique filename
        filename = str(uuid.uuid4()) + os.path.splitext(file.filename)[1]
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        return jsonify({
            'url': url_for('static', filename=f'uploads/{filename}'),
            'success': True
        })
    except Exception as e:
        return jsonify({
            'error': str(e),
            'success': False
        }), 500

@app.route("/process", methods=["POST"])
def process():
    if "human_image" not in request.files or "cloth_image" not in request.files:
        return jsonify({"error": "Missing images"}), 400

    human_image = request.files["human_image"]
    cloth_image = request.files["cloth_image"]

    human_filename = f"human_{uuid.uuid4().hex}.jpg"
    cloth_filename = f"cloth_{uuid.uuid4().hex}.jpg"

    human_image_path = os.path.join(app.config['UPLOAD_FOLDER'], human_filename)
    cloth_image_path = os.path.join(app.config['UPLOAD_FOLDER'], cloth_filename)

    human_image.save(human_image_path)
    cloth_image.save(cloth_image_path)

    human_url = upload_to_imgbb(human_image_path)
    cloth_url = upload_to_imgbb(cloth_image_path)

    if not human_url or not cloth_url:
        return jsonify({"error": "Failed to upload images"}), 500

    # Call the virtual try-on process
    result = process_image(human_url, cloth_url)

    # Delete the local files after processing
    os.remove(human_image_path)
    os.remove(cloth_image_path)

    if result and "image" in result:
        return jsonify({
            "image": {
                "url": result["image"]["url"],
                "content_type": result["image"]["content_type"],
                "file_name": result["image"]["file_name"],
                "file_size": result["image"]["file_size"],
                "width": result["image"]["width"],
                "height": result["image"]["height"]
            },
            "mask": {
                "url": result["mask"]["url"],
                "content_type": result["mask"]["content_type"],
                "file_name": result["mask"]["file_name"],
                "file_size": result["mask"]["file_size"],
                "width": result["mask"]["width"],
                "height": result["mask"]["height"]
            }
        })
    else:
        return jsonify({"error": "Failed to generate virtual try-on image"}), 500

if __name__ == "__main__":
    app.run(debug=True)


# import img2pdf
# from PIL import Image
# import os

# # storing image path
# img_path = "C:\\Users\\amity\\OneDrive\\Desktop\\tbate"

# # storing pdf path
# pdf_path = "C:\\Users\\amity\\OneDrive\\Desktop\\tbate\\tbate11.pdf"

# # list to store image file paths
# image_paths = []

# # traversing the folder and getting all image file paths
# for dirpath, dirnames, filenames in os.walk(img_path):
#     for filename in filenames:
#         if filename.lower().endswith(('.jpg', '.jpeg', '.png')):  # check for image formats
#             image_paths.append(os.path.join(dirpath, filename))

# # Convert images to PDF
# with open(pdf_path, "wb") as file:
#     file.write(img2pdf.convert(image_paths))

# print(f"PDF saved at {pdf_path}")

# import requests
