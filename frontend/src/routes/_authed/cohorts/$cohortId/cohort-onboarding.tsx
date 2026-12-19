import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { createFileRoute, redirect } from "@tanstack/react-router";
import { getCohortMember, onboardCohortMember } from "@/lib/api.ts";
import {
  type CreateCohortProfile,
  type CreateCohortProfileInputType,
  createCohortProfileSchema,
  type FocusOption,
  type TimelineOption,
} from "@/types/cohort-members.ts";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.tsx";

type CohortsOnboardingSearch = {
  redirect?: string; // page to return to after completing cohort onboarding
};

/**
 * The options for the focus question.
 */
const FOCUS_OPTIONS: { value: FocusOption; label: string }[] = [
  {
    value: "challenge",
    label: "I'm here to make the best project possible and challenge myself.",
  },
  {
    value: "upskilling",
    label:
      "I'm here to learn, and would prioritise my / my trainees' learning over project polish.",
  },
  {
    value: "vibes",
    label:
      "I'm here for the good vibes and am happy to work with a less active group.",
  },
];

/**
 * The options for the timeline question.
 */
const TIMELINE_OPTIONS: { value: TimelineOption; label: string }[] = [
  { value: "term", label: "I'd want to work throughout the term" },
  { value: "holidays", label: "I'd want to work in the holidays" },
  { value: "both", label: "I'm fine working across both" },
];

// Query options to fetch a user's cohort member, given their ID and the cohort's ID
const userCohortMemberQueryOptions = (cohortId: string, userId: string) => ({
  queryKey: ["user", "cohortMember", cohortId, userId],
  queryFn: () => getCohortMember(cohortId, userId),
});

export const Route = createFileRoute(
  "/_authed/cohorts/$cohortId/cohort-onboarding",
)({
  beforeLoad: async ({ context, search, params }) => {
    // Fetch the user's cohort member
    const cohortMember = await context.queryClient.query(
      userCohortMemberQueryOptions(params.cohortId, context.user.id),
    );

    if (cohortMember.isCohortOnboarded) {
      if (search.redirect) {
        throw redirect({
          to: search.redirect,
          replace: true,
        });
      } else {
        throw redirect({
          to: "/cohorts/$cohortId",
          params: {
            cohortId: params.cohortId,
          },
          replace: true,
        });
      }
    }
  },
  validateSearch: (
    search: Record<string, unknown>,
  ): CohortsOnboardingSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: CohortsOnboarding,
});

function CohortsOnboarding() {
  // Get redirect parameter, cohort ID and use navigate
  const { redirect: redirectParam } = Route.useSearch();
  const { cohortId } = Route.useParams();
  const navigate = Route.useNavigate();

  // Get the logged-in user
  const { user } = Route.useRouteContext();
  // const { data: cohortMember } = useSuspenseQuery(
  //   userCohortMemberQueryOptions(cohortId, user.id),
  // );

  // Create TanStack form
  const formDefaults: CreateCohortProfileInputType = {
    focus: "upskilling",
    timeline: "holidays",
    ideas: [],
    site: "",
  };
  const form = useForm({
    defaultValues: formDefaults,
    validators: {
      onSubmit: createCohortProfileSchema,
    },
    onSubmit: async ({ value }) => {
      // Parse input
      const onboardPayload: CreateCohortProfile =
        createCohortProfileSchema.parse(value);

      // Create cohort profile
      // TODO: Handle errors better here
      await onboardCohortMember(cohortId, user.id, onboardPayload);

      // Redirect to the cohort page or set redirect
      if (redirectParam) {
        await navigate({ to: redirectParam });
      } else {
        await navigate({ to: "/cohorts/$cohortId", params: { cohortId } });
      }
    },
  });

  // Return onboarding screen
  return (
    <div className="flex min-h-screen flex-col items-center justify-center text-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Set up your cohort profile</CardTitle>
          <CardDescription>
            Tell us what you're looking for out of training program so we can
            help you find a team!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="cohort-member-onboarding-form"
            onSubmit={(e) => {
              e.preventDefault();
              return form.handleSubmit();
            }}
          >
            <FieldGroup className="gap-4">
              <form.Field
                name="focus"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid} className="text-left">
                      <FieldLabel>
                        What would you like to get out of TP?
                      </FieldLabel>
                      <RadioGroup
                        value={field.state.value}
                        onValueChange={(val) =>
                          field.handleChange(val as FocusOption)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        className="gap-3.5"
                      >
                        {FOCUS_OPTIONS.map((option) => {
                          const itemId = `${field.name}-${option.value}`;
                          return (
                            <div
                              key={option.value}
                              className="flex items-center space-x-2"
                            >
                              <RadioGroupItem
                                value={option.value}
                                id={itemId}
                              />
                              <Label
                                htmlFor={itemId}
                                className="cursor-pointer font-normal"
                              >
                                {option.label}
                              </Label>
                            </div>
                          );
                        })}
                      </RadioGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />

              <form.Field
                name="timeline"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid} className="text-left">
                      <FieldLabel>When would you like to work?</FieldLabel>
                      <RadioGroup
                        value={field.state.value}
                        onValueChange={(val) =>
                          field.handleChange(val as TimelineOption)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        className="gap-3.5"
                      >
                        {TIMELINE_OPTIONS.map((option) => {
                          const itemId = `${field.name}-${option.value}`;
                          return (
                            <div
                              key={option.value}
                              className="flex items-center space-x-2"
                            >
                              <RadioGroupItem
                                value={option.value}
                                id={itemId}
                              />
                              <Label
                                htmlFor={itemId}
                                className="cursor-pointer font-normal"
                              >
                                {option.label}
                              </Label>
                            </div>
                          );
                        })}
                      </RadioGroup>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </Field>
                  );
                }}
              />

              <form.Field
                name="site"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid;
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Application Website
                      </FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value ?? ""}
                        onBlur={field.handleBlur}
                        onChange={(e) =>
                          field.handleChange(
                            e.target.value === "" ? null : e.target.value,
                          )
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
                form="cohort-member-onboarding-form"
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
