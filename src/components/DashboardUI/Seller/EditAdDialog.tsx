"use client";

import { cn } from "cn";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";

import type { Ad } from "./ad-types";

const textareaClassName =
  "border-input focus-visible:border-ring focus-visible:ring-ring/50 dark:bg-input/30 w-full min-w-0 rounded-lg border bg-transparent px-3 py-2.5 text-base transition-colors outline-none focus-visible:ring-3 placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

const rentTypeOptions = [
  { label: "Per Hour", value: "hour" },
  { label: "Per Day", value: "day" },
  { label: "Per Week", value: "week" },
  { label: "Per Month", value: "month" },
];

const categoryOptions = [
  { label: "Construction", value: "construction" },
  { label: "Photography", value: "photography" },
  { label: "Vehicles", value: "vehicles" },
  { label: "Agriculture", value: "agriculture" },
  { label: "Electronics", value: "electronics" },
  { label: "Event/Program", value: "event" },
  { label: "Others", value: "others" },
];

type EditAdDialogProps = {
  ad: Ad | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (ad: Ad) => void;
};

const EditAdDialog = ({
  ad,
  open,
  onOpenChange,
  onUpdated,
}: EditAdDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-h-[calc(100vh-2rem)] min-w-[calc(80vh-2rem)] overflow-y-auto bg-background p-0 sm:max-w-3xl">
        {ad ? (
          <EditAdForm
            key={ad._id}
            ad={ad}
            onCancel={() => onOpenChange(false)}
            onUpdated={onUpdated}
          />
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  );
};

const EditAdForm = ({
  ad,
  onCancel,
  onUpdated,
}: {
  ad: Ad;
  onCancel: () => void;
  onUpdated: (ad: Ad) => void;
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const categoryItems =
    ad.category && !categoryOptions.some((item) => item.value === ad.category)
      ? [
          ...categoryOptions,
          { label: ad.category, value: ad.category },
        ]
      : categoryOptions;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");

    const formData = new FormData(event.currentTarget);

    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const price = Number(formData.get("price"));
    const quantity = Number(formData.get("quantity"));
    const rentType = String(formData.get("rentType") ?? "").trim();
    const location = String(formData.get("location") ?? "").trim();
    const imageFile = formData.get("image");

    if (title.length < 3) {
      setSubmitError("Title must be at least 3 characters long.");
      return;
    }

    if (description.length < 20) {
      setSubmitError("Description must be at least 20 characters long.");
      return;
    }

    if (!category) {
      setSubmitError("Please select a category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setSubmitError("Please enter a valid price in USD.");
      return;
    }

    if (!rentType) {
      setSubmitError("Please select a rent type.");
      return;
    }

    if (!location) {
      setSubmitError("Please enter a location.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setSubmitError("Quantity must be a whole number of at least 1.");
      return;
    }

    setIsSubmitting(true);

    let updatedAd: Ad | null = null;
    let successMessage = "Ad updated successfully.";

    try {
      const { data: tokenData, error: tokenError } = await authClient.token();
      if (tokenError || !tokenData?.token) {
        throw new Error("Unauthorized. Please log in again.");
      }

      let image = ad.image;

      if (imageFile instanceof File && imageFile.size > 0) {
        const imgbbFormData = new FormData();
        imgbbFormData.append("image", imageFile);

        const imgBBResponse = await fetch(
          `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMG_BB_URL}`,
          {
            method: "POST",
            body: imgbbFormData,
          },
        );

        const imgBBResult = await imgBBResponse.json().catch(() => null);

        if (!imgBBResponse.ok || !imgBBResult?.success) {
          throw new Error(imgBBResult?.error?.message || "Image upload failed.");
        }

        const uploadedImage = imgBBResult.data?.url;
        if (!uploadedImage) {
          throw new Error("Image upload failed.");
        }

        image = uploadedImage;
      }

      const updates = {
        title,
        description,
        category,
        price,
        rentType,
        location,
        quantity,
        image,
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL as string}/updateAds/${ad._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updates),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Failed to update ad.");
      }

      updatedAd = (result?.data ?? { ...ad, ...updates }) as Ad;
      successMessage = result?.message || successMessage;
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to update ad.",
      );
    } finally {
      setIsSubmitting(false);
    }

    if (updatedAd) {
      onUpdated(updatedAd);
      toast.success(successMessage);
      onCancel();
    }
  };

  return (
    <>
      <div className="border-b border-border/70 bg-muted/20 px-6 py-5 sm:px-8">
        <AlertDialogHeader className="space-y-1.5 text-left">
          <AlertDialogTitle className="text-2xl font-semibold tracking-tight text-foreground">
            Edit Ad
          </AlertDialogTitle>
          <AlertDialogDescription className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Update the details below. Changes appear in your ads list as soon as
            they are saved.
          </AlertDialogDescription>
        </AlertDialogHeader>
      </div>

      <form
        className="flex flex-col gap-6 px-6 py-6 sm:px-8 sm:py-7"
        noValidate={false}
        onSubmit={handleSubmit}
      >
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {submitError}
          </div>
        )}

        <FieldGroup className="gap-6">
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Ad details
              </h3>
              <p className="text-xs text-muted-foreground">
                Basic information about what you are renting.
              </p>
            </div>

            <Field>
              <FieldLabel htmlFor="edit-ad-title">Title</FieldLabel>
              <Input
                id="edit-ad-title"
                name="title"
                type="text"
                defaultValue={ad.title}
                placeholder="e.g. Professional DSLR Camera"
                minLength={3}
                maxLength={100}
                required
                autoComplete="off"
                className="h-10"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-ad-description">Description</FieldLabel>
              <textarea
                id="edit-ad-description"
                name="description"
                defaultValue={ad.description ?? ""}
                placeholder="Describe the item condition, included accessories, and any rental notes..."
                minLength={20}
                required
                rows={5}
                className={cn(textareaClassName, "min-h-32 resize-y")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="edit-ad-category">Category</FieldLabel>
                <Select
                  items={categoryItems}
                  name="category"
                  defaultValue={ad.category ?? "others"}
                  required
                >
                  <SelectTrigger id="edit-ad-category" className="h-10 w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectGroup>
                      {categoryItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-ad-rent-type">Rent Type</FieldLabel>
                <Select
                  items={rentTypeOptions}
                  name="rentType"
                  defaultValue={ad.rentType ?? "day"}
                  required
                >
                  <SelectTrigger
                    id="edit-ad-rent-type"
                    className="h-10 w-full"
                  >
                    <SelectValue placeholder="Select rent type" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectGroup>
                      {rentTypeOptions.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </section>

          <section className="space-y-4 border-t border-border/70 pt-6">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Pricing & availability
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="edit-ad-price">
                  Asking Price (USD)
                </FieldLabel>
                <InputGroup className="h-10">
                  <InputGroupInput
                    id="edit-ad-price"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    defaultValue={ad.price}
                    placeholder="35.00"
                    required
                    className="h-10"
                  />
                  <InputGroupAddon
                    align="inline-end"
                    className="font-medium text-muted-foreground"
                  >
                    <InputGroupText>USD</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="edit-ad-quantity">Quantity</FieldLabel>
                <Input
                  id="edit-ad-quantity"
                  name="quantity"
                  type="number"
                  defaultValue={ad.quantity ?? 1}
                  placeholder="1"
                  min={1}
                  required
                  autoComplete="off"
                  className="h-10"
                />
              </Field>
            </div>
          </section>

          <section className="space-y-4 border-t border-border/70 pt-6">
            <Field>
              <FieldLabel htmlFor="edit-ad-location">Location</FieldLabel>
              <Input
                id="edit-ad-location"
                name="location"
                type="text"
                defaultValue={ad.location ?? ""}
                placeholder="House, road, area, city, Bangladesh"
                maxLength={200}
                required
                autoComplete="off"
                className="h-10"
              />
              <FieldDescription>
                Where renters can find or pick up this item.
              </FieldDescription>
            </Field>
          </section>

          <section className="space-y-4 border-t border-border/70 pt-6">
            <Field>
              <FieldLabel htmlFor="edit-ad-image">Ad Image</FieldLabel>
              <div className="flex items-center gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  <Image
                    src={ad.image}
                    alt={`${ad.title} preview`}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Input
                    id="edit-ad-image"
                    name="image"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,.png,.jpg,.jpeg"
                    className="h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/15"
                  />
                  <FieldDescription>
                    Upload a PNG, JPG, or JPEG to replace the current image.
                    Leave empty to keep it.
                  </FieldDescription>
                </div>
              </div>
            </Field>
          </section>
        </FieldGroup>

        <div className="flex flex-col-reverse gap-3 border-t border-border/70 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="sm:min-w-28"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="gap-2 sm:min-w-36"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Updating...
              </>
            ) : (
              "Update Ad"
            )}
          </Button>
        </div>
      </form>
    </>
  );
};

export default EditAdDialog;
