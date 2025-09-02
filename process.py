import fal_client
import os

# api_key = 'API_KEY'
api_key = "YOUR_FALAI_API"
os.environ["FAL_KEY"] = api_key

# 
def process_image(human_image_path, cloth_image_path):
    result = fal_client.subscribe(
        "fal-ai/idm-vton",
        arguments={
            "human_image_url": human_image_path,
            "garment_image_url": cloth_image_path,
            "description": "Virtual try-on"
        },
        with_logs=True
    )
    print(result)
    return result
