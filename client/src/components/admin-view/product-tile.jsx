import { optimizeImage } from "@/lib/utils";
import { Button } from "../ui/button";
import { Card, CardContent, CardFooter } from "../ui/card";

function AdminProductTile(
  { product, setCurrentEditedId, setOpenCreateProductsDialog, setFormData, handleDelete }
) {
  return (
    <Card className="w-full max-w-sm mx-auto pt-0 font-['noto-sans']">
      <div>
        <div className="relative">
          <img
            srcSet={`${optimizeImage(product?.image, 400)} 400w, ${optimizeImage(product?.image, 800)} 800w`}
            sizes="(max-width: 400px) 100vw, 384px"
            src={optimizeImage(product?.image, 600)}
            loading="lazy"
            alt={product?.title}
            className="w-full h-[300px] object-cover rounded-t-lg"
          />
        </div>
        <CardContent >
          <h2 className="text-xl sm:h-[3.5rem] line-clamp-3 font-bold mb-2">
            {product?.title}
          </h2>
          <div className="flex justify-between items-center mb-2">
            <span className={`
            ${product?.salePrice > 0 ? 'line-through' : ''} 
              text-lg font-semibold text-primary`
            }>
              ${product?.price}
            </span>
            {
              product?.salePrice > 0 ? <span>${product?.salePrice}</span> : null
            }
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <Button
            onClick={() => {
              setOpenCreateProductsDialog(true)
              setCurrentEditedId(product?._id);
              setFormData(product);
            }}>
            Edit
          </Button>
          <Button onClick={() => handleDelete(product?._id)}>Delete</Button>
        </CardFooter>
      </div>
    </Card>
  );
}

export default AdminProductTile;