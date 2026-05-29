import cloudinary.uploader


def upload_media(file, folder="posts"):
    try:
        result = cloudinary.uploader.upload(
            file,
            folder=f"instagram_clone/{folder}",
            resource_type="auto"
        )

        return {
            "success": True,
            "url": result.get("secure_url"),
            "public_id": result.get("public_id")
        }

    except Exception as e:
        return {
            "success": False,
            "message": str(e)
        }