import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { useForm } from "@tanstack/react-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import {
  onboardUserSchema,
  type OnboardUserInputType,
  type OnboardUser,
} from "@/types/users.ts";
import { onboardUser } from "@/lib/api.ts";

type AccountOnboardingSearch = {
  redirect?: string; // page to return to after signing in
};

export const Route = createFileRoute("/_authed/account-onboarding")({
  validateSearch: (
    search: Record<string, unknown>,
  ): AccountOnboardingSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: AccountOnboarding,
});

function AccountOnboarding() {
  // Get redirect parameter and use navigate
  const { redirect: redirectParam } = Route.useSearch();
  const navigate = Route.useNavigate();

  // Get the logged-in user
  const { user } = Route.useRouteContext();

  // Check if the user has already completed onboarding
  if (user.isOnboarded) {
    // TODO: Redirect to the active cohort, however that's determined
    navigate({ to: redirectParam ?? "/no-cohort" });
  }

  // Create TanStack form
  const formDefaults: OnboardUserInputType = {
    name: user.name,
    degree: "",
    year: 1,
    zid: "",
    bio: null,
    interests: [],
  };
  const form = useForm({
    defaultValues: formDefaults,
    validators: {
      onSubmit: onboardUserSchema,
    },
    onSubmit: async ({ value }) => {
      // Parse input
      const onboardPayload: OnboardUser = onboardUserSchema.parse(value);

      // Onboard user
      // TODO: Handle errors better here
      await onboardUser(user.id, onboardPayload);

      // Redirect to the user's landing page or set redirect
      // TODO: Redirect to the active cohort, however that's determined
      await navigate({ to: redirectParam ?? "/no-cohort" });
    },
  });

  // Create interests state
  const [interestInput, setInterestInput] = useState("");

  // Return onboarding screen
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Finish setting up your account</CardTitle>
          <CardDescription>
            We need a couple more details before you can start using Tangles.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="user-onboarding-form"
            onSubmit={(e) => {
              e.preventDefault();
              return form.handleSubmit();
            }}
          >
            <FieldGroup className="gap-4">
              <form.Field
                name="name"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="degree"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Degree</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="year"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Year</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="number"
                        min={1}
                        max={10}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(e.target.valueAsNumber)
                        }
                        aria-invalid={isInvalid}
                      />
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="zid"
                children={(field) => {
                  const noZid = field.state.value === null;
                  const isInvalid =
                    !noZid &&
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid;

                  return (
                    <Field data-invalid={isInvalid} className="gap-1.5">
                      <div className="flex items-center justify-between">
                        <FieldLabel htmlFor={field.name}>UNSW zID</FieldLabel>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="no-zid"
                            checked={noZid}
                            onCheckedChange={(checked) => {
                              field.handleChange(checked ? null : "");
                            }}
                          />
                          <Label
                            htmlFor="no-zid"
                            className="text-muted-foreground cursor-pointer text-xs font-normal"
                          >
                            I'm not a UNSW student
                          </Label>
                        </div>
                      </div>

                      <InputGroup>
                        <InputGroupAddon>
                          <InputGroupText>z</InputGroupText>
                        </InputGroupAddon>
                        <Input
                          id={field.name}
                          name={field.name}
                          type="text"
                          inputMode="numeric"
                          maxLength={7}
                          placeholder="5555555"
                          disabled={noZid}
                          value={field.state.value ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            // Strip non-digits and any accidental leading "z"
                            field.handleChange(
                              e.target.value.replace(/\D/g, "").slice(0, 7),
                            );
                          }}
                          aria-invalid={isInvalid}
                        />
                      </InputGroup>

                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="bio"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  const currentLength = field.state.value?.length ?? 0;

                  return (
                    <Field data-invalid={isInvalid} className="gap-1.5">
                      <FieldLabel htmlFor={field.name}>Bio</FieldLabel>
                      <InputGroup>
                        <InputGroupTextarea
                          id={field.name}
                          name={field.name}
                          rows={4}
                          maxLength={500}
                          placeholder="Tell others a bit about yourself..."
                          value={field.state.value ?? ""}
                          onBlur={field.handleBlur}
                          onChange={(e) => {
                            const empty = e.target.value === "";
                            field.handleChange(empty ? null : e.target.value);
                          }}
                          aria-invalid={isInvalid}
                        />
                        <InputGroupAddon align="block-end">
                          <InputGroupText className="ml-auto text-xs">
                            {currentLength}/500
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
              <form.Field
                name="interests"
                children={(field) => {
                  // Get current interests and determine if we're at the limit
                  const interests = field.state.value ?? [];
                  const isAtLimit = interests.length >= 5;

                  // Check if there were any validation errors after user input
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;

                  // Callback to add a new interest
                  const addInterest = () => {
                    // Check if the length of the interest is too short or we're at the limit, ending
                    // handling if either of these is true
                    const trimmed = interestInput.trim();
                    if (!trimmed || trimmed.length < 2 || isAtLimit) return;

                    // Clear interest input if a (case-insensitive) duplicate was entered
                    if (
                      interests.some(
                        (item) => item.toLowerCase() === trimmed.toLowerCase(),
                      )
                    ) {
                      setInterestInput("");
                      return;
                    }

                    // Otherwise, update the user's interests and clear interest input
                    field.handleChange([...interests, trimmed]);
                    setInterestInput("");
                  };

                  // Callback to remove an existing interest
                  const removeInterest = (indexToRemove: number) => {
                    field.handleChange(
                      interests.filter((_, i) => i !== indexToRemove),
                    );
                  };

                  // Return field
                  return (
                    <Field data-invalid={isInvalid} className="gap-1.5">
                      <div className="flex items-center justify-between">
                        <FieldLabel htmlFor={field.name}>Interests</FieldLabel>
                        <span className="text-muted-foreground text-xs">
                          {interests.length}/5
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <Input
                          id={field.name}
                          placeholder={
                            isAtLimit
                              ? "Maximum of 5 interests reached"
                              : "What are you interested in?"
                          }
                          maxLength={50}
                          disabled={isAtLimit}
                          value={interestInput}
                          onBlur={field.handleBlur}
                          onChange={(e) => setInterestInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === ",") {
                              e.preventDefault();
                              addInterest();
                            }
                          }}
                          aria-invalid={isInvalid}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={
                            isAtLimit || interestInput.trim().length < 2
                          }
                          onClick={addInterest}
                        >
                          Add
                        </Button>
                      </div>

                      {interests.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {interests.map((interest, index) => (
                            <Badge
                              key={interest}
                              variant="secondary"
                              className="gap-1 pr-1.5"
                            >
                              <span>{interest}</span>
                              <button
                                type="button"
                                onClick={() => removeInterest(index)}
                                className="text-muted-foreground hover:text-foreground rounded-full p-0.5"
                                aria-label={`Remove ${interest}`}
                              >
                                <X className="size-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}

                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <form.Subscribe
            selector={(state) => state.isSubmitting}
            children={(isSubmitting) => (
              <Button
                type="submit"
                className="w-full"
                form="user-onboarding-form"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Saving..." : "Submit"}
              </Button>
            )}
          />
        </CardFooter>
      </Card>
    </div>
  );
}
