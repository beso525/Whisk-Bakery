import { FileIcon, UploadCloudIcon, XIcon } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useEffect, useRef } from "react";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import api from "@/api";

function ImageUpload({
  imageFile,
  setImageFile,
  uploadedImageUrl,
  setUploadedImageUrl,
  imageLoadngState,
  setImageLoadingState,
  isEditing
}) {
  const inputRef = useRef(null);

  function handleImageFileChange(event) {
    const selectedFile = event.target.files?.[0]
    if (selectedFile) setImageFile(selectedFile)
  }

  function handleDragOver(event) {
    event.preventDefault();
  }

  function handleDrop(event) {
    event.preventDefault()
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) setImageFile(droppedFile);
  }

  function handleRemoveImage() {
    setImageFile(null)
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function uploadedImageToCloudinary() {
    setImageLoadingState(true);
    const data = new FormData;
    data.append('my_file', imageFile)
    const response = await api.post('/api/admin/products/upload-image', data)
    if (response?.data?.success) {
      setUploadedImageUrl(response.data.result.url)
      setImageLoadingState(false)
    }
  }

  useEffect(() => {
    if (imageFile !== null) uploadedImageToCloudinary();
  }, [imageFile])

  return (
    <div className="w-full max-w-md mx-auto mt-4">
      <Label className="text-lg font-semibold mb-2 block">Upload Image</Label>
      <div onDragOver={handleDragOver} onDrop={handleDrop} className={`
        ${isEditing ? 'opacity-40' : ""}
        border-2 border-dashed rounded-lg p-4`}
      >
        <Input
          id="image-upload"
          type="file"
          ref={inputRef}
          onChange={handleImageFileChange}
          className="hidden"
          disabled={isEditing}
        />
        {
          !imageFile ? (
            <Label
              htmlFor="image-upload"
              className={`${isEditing ? 'cursor-not-allowed' : "cursor-pointer"
                } flex flex-col item-center justify-center h-32 `}>
              <UploadCloudIcon className="w-10 h-10 text-muted-foreground mb-2" />
              <span>Drag & Drop or Click to Upload</span>
            </Label>) : (
            imageLoadngState ?
              <Skeleton className="h-10 bg-gray-100" /> :
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  {imageFile.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(imageFile)}
                      alt="Preview"
                      className="w-12 h-12 object-cover rounded-md mr-2 border"
                    />
                  ) : (<FileIcon className="w-8 text-primary mr-2 h-8" />)}
                </div>
                <p className="text-sm font-medium">{imageFile.name}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={handleRemoveImage}>
                  <XIcon className="w-4 h-4" />
                  <span className="sr-only">Remove File</span>
                </Button>
              </div>

          )}
      </div>
    </div >
  )
}

export default ImageUpload;