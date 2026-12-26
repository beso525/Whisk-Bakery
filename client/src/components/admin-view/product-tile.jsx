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
            srcSet={[300, 400, 600, 800].map(w => `${optimizeImage(product?.image, w)} ${w}w`).join(", ")}
            sizes="(max-width: 639px) calc(100vw - 6rem), (max-width: 1023px) 40vw, 384px"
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