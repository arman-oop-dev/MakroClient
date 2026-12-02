"use client";

import { Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";

type RentCheckoutButtonProps = {
  priceLabel: string;
};

const RentCheckoutButton = ({ priceLabel }: RentCheckoutButtonProps) => {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      aria-busy={pending}
      className="mt-6 w-full justify-center bg-primary text-primary-foreground hover:bg-primary/90"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Starting checkout...
        </>
      ) : (
        <>
          Rent
          <span className="ml-1 font-semibold">{priceLabel}</span>
        </>
      )}
    </Button>
  );
};

export default RentCheckoutButton;
