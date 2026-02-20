"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Star, StarHalf } from "lucide-react";
import { Link } from "react-router-dom";
import { ControllerRenderProps, useForm } from "react-hook-form";
import z from "zod";

import { cn } from "@/lib/utils";

import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Product } from "@/lib/productApi";

type StockStatusCode = "IN_STOCK" | "OUT_OF_STOCK";

interface StockInfo {
  stockStatusCode?: StockStatusCode;
  stockQuantity?: number;
}

type option = {
  id: string;
  label: string;
  stockInfo: StockInfo;
  color?: string;
  value: string;
};

interface Hinges {
  label: string;
  id: string;
  name: FieldName;
  options?: option[];
  min?: number;
  max?: number;
}

interface ProductImagesProps {
  images: Array<{
    src: string;
    alt: string;
  }>;
}

interface ReviewsProps {
  rate: number;
  totalReviewers: string;
}

interface PriceProps {
  regular: number;
  sale?: number;
  currency: string;
  text?: string;
}

interface ProductInfoProps {
  info?: Array<{
    label: string;
    value: string;
    link?: string;
  }>;
}

type FormType = z.infer<typeof formSchema>;
type FieldName = keyof FormType;

type SizeOptionProps = option;

interface RadioGroupProps {
  options?: Array<option>;
  field: ControllerRenderProps<FormType>;
}

interface ProductFormProps {
  hinges?: Record<FieldName, Hinges>;
  selected: Partial<FormType>;
}

const MAX_STARS = 5;

interface ProductDetail1Props {
  className?: string;
  product?: Product;
  onAddToCart?: () => void;
}

const ProductDetail1 = ({ className, product, onAddToCart }: ProductDetail1Props) => {
    if (!product) return null;

    // Default images if none provided
    const displayImages = product.images && product.images.length > 0 
        ? product.images.map(img => ({ src: img, alt: product.name }))
        : [{ src: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80", alt: product.name }];

    // Mock hinges for now as backend doesn't seem to have variant info yet
    // In a real scenario, this would come from product.variants or similar
    const hinges: Partial<Record<FieldName, Hinges>> = {
        size: {
            label: "Select size",
            id: "size",
            name: "size",
            options: [
                { id: "s", label: "s", value: "s", stockInfo: { stockStatusCode: "IN_STOCK" } },
                { id: "m", label: "m", value: "m", stockInfo: { stockStatusCode: "IN_STOCK" } },
                { id: "l", label: "l", value: "l", stockInfo: { stockStatusCode: "IN_STOCK" } },
            ]
        }
    };

  return (
    <section className={cn("py-32", className)}>
      <div className="container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <ProductImages images={displayImages} />
          </div>
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
                    {product.name}
                  </h1>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <Reviews
                      rate={product.average_rating || 0}
                      totalReviewers={product.review_count ? `${product.review_count}` : "0"}
                    />
                    <Badge variant={product.stock_quantity > 0 ? "secondary" : "destructive"}>
                      <CircleCheck className="mr-1 h-3 w-3" />
                      {product.stock_quantity > 0 
                        ? `${product.stock_quantity} in stock` 
                        : "Out of Stock"}
                    </Badge>
                  </div>
                </div>
                <Price 
                    regular={product.retail_price || 0} 
                    sale={undefined} // Assuming no sale price structure in Product yet
                    currency="LKR" // Or generic currency
                />
              </div>

              <p className="text-muted-foreground">
                {product.description}
              </p>
            </div>
            <div className="flex gap-4"> 
              <Button size="lg" className="" onClick={onAddToCart}>
              Add to Cart
            </Button>
            <Button size="lg" className="">
              Buy Now
            </Button>
            </div>
            

            {/* Only show form if we actually had variants */}
             {/* <ProductForm
              hinges={hinges}
              selected={{
                quantity: 1,
              }}
            /> */}

            <ProductInfo
              info={[
                {
                  label: "Category",
                  value: product.category_name || "General",
                },
                {
                  label: "Shop",
                  value: product.shop_name || "Unknown",
                  link: product.shop_id ? `/business/${product.shop_id}` : undefined,
                },
                {
                    label: "Seller",
                    value: product.seller_name || "Unknown", 
                }
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

const ProductInfo = ({ info }: ProductInfoProps) => {
  if (!info) return;

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold">Product Details</h2>
      <dl>
        {info.map((item, index) => (
          <div
            key={`product-detail-1-info-${index}`}
            className="flex items-center justify-between border-b py-3 last:border-b-0"
          >
            <dt className="text-sm font-medium text-muted-foreground">
              {item.label}
            </dt>
            <dd className="text-sm font-medium">
              {item.link ? (
                <Link to={item.link} className="text-primary hover:underline">
                  {item.value}
                </Link>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const ProductImages = ({ images }: ProductImagesProps) => {
  return (
    <Carousel
      opts={{
        breakpoints: {
          "(min-width: 768px)": {
            active: false,
          },
        },
      }}
    >
      <CarouselContent className="gap-4 md:m-0 md:grid md:grid-cols-3 xl:gap-5">
        {images.map((img, index) => (
          <CarouselItem
            className="first:col-span-3 md:p-0"
            key={`product-detail-1-image-${index}`}
          >
            <AspectRatio ratio={1} className="overflow-hidden rounded-lg">
              <img
                src={img.src}
                alt={img.alt}
                className="block size-full object-cover object-center"
              />
            </AspectRatio>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="md:hidden">
        <CarouselPrevious className="left-4" />
        <CarouselNext className="right-4" />
      </div>
    </Carousel>
  );
};

const Reviews = ({ rate, totalReviewers }: ReviewsProps) => {
  const renderStars = () => {
    const fullStars = Math.floor(rate);
    const hasHalfStar = rate % 1 >= 0.5;
    const emptyStars = MAX_STARS - fullStars - (hasHalfStar ? 1 : 0);

    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star
          key={`product-detail-1-star-full-${i}`}
          className="size-4 fill-yellow-500 stroke-yellow-500"
        />,
      );
    }

    if (hasHalfStar) {
      stars.push(
        <div key="product-detail-1-half-star" className="relative size-4">
          <StarHalf className="absolute top-0 right-0 size-full fill-yellow-500 stroke-yellow-500" />
          <StarHalf className="absolute top-0 left-0 size-full -scale-x-100 fill-black/15 stroke-black/15 dark:invert" />
        </div>,
      );
    }

    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Star
          key={`product-detail-1-star-empty-${i}`}
          className="size-4 fill-black/15 stroke-black/15 dark:invert"
        />,
      );
    }

    return stars;
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">{renderStars()}</div>
      {totalReviewers && (
        <p className="text-base leading-none font-medium whitespace-nowrap text-muted-foreground">
          {totalReviewers} reviews
        </p>
      )}
    </div>
  );
};

const formSchema = z.object({
  color: z.string(),
  quantity: z.number().min(1),
  size: z.string(),
});

const ProductForm = ({ hinges, selected }: ProductFormProps) => {
  const form = useForm<FormType>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      color: selected?.color,
      size: selected?.size,
      quantity: selected?.quantity,
    },
  });

  function onSubmit(values: FormType) {
    console.log(values);
  }

  const sizeHinges = hinges?.size;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {sizeHinges && (
          <FormField
            control={form.control}
            name={sizeHinges.name}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-semibold">
                  {sizeHinges.label}
                </FormLabel>
                <FormControl>
                  <SizeRadioGroup field={field} options={sizeHinges.options} />
                </FormControl>
              </FormItem>
            )}
          />
        )}
      </form>
    </Form>
  );
};

const Price = ({ regular, sale, currency }: PriceProps) => {
  // if (!regular || !currency) return; // Allow 0 price

  const formatCurrency = (
    value: number,
    currency: string = "LKR",
    locale: string = "en-LK",
  ) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    }).format(value);
  };

  return (
    <div className="flex items-center gap-2">
      {sale && (
        <span className="text-right text-2xl font-bold text-primary">
          {formatCurrency(sale, currency)}
        </span>
      )}
      <span
        className={`text-right text-2xl font-bold ${
          sale ? "text-muted-foreground line-through" : "text-foreground"
        }`}
      >
        {formatCurrency(regular, currency)}
      </span>
    </div>
  );
};

const SizeRadioGroup = ({ options, field }: RadioGroupProps) => {
  if (!options) return;

  return (
    <RadioGroup
      {...field}
      value={`${field.value}`}
      onValueChange={(value) => {
        if (value != field.value && value) {
          field.onChange(value);
        }
      }}
      className="flex flex-wrap gap-3"
    >
      {options &&
        options.map((item, index) => (
          <FormItem key={`product-detail-1-size-input-${index}`}>
            <SizeOption
              stockInfo={item.stockInfo}
              id={item.id}
              label={item.label}
              value={item.value}
            />
          </FormItem>
        ))}
    </RadioGroup>
  );
};

const SizeOption = ({ id, label, stockInfo, value }: SizeOptionProps) => {
  const isOutOfStock = stockInfo.stockStatusCode === "OUT_OF_STOCK";

  return (
    <FormLabel
      htmlFor={id}
      className="relative flex h-10 w-16 cursor-pointer items-center justify-center rounded-md border text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground has-checked:bg-primary has-checked:text-primary-foreground has-disabled:pointer-events-none has-disabled:opacity-50"
    >
      <RadioGroupItem
        id={id}
        className="sr-only"
        value={value}
        disabled={isOutOfStock}
      />
      <span className="uppercase">{label}</span>
      {isOutOfStock && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-px w-full rotate-45 bg-border"></div>
        </div>
      )}
    </FormLabel>
  );
};

export { ProductDetail1 };
