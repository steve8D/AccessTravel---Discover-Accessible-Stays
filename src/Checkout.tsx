import { useState } from "react";
import { useAppDispatch, useAppSelector } from "./ReduxHooks.ts";
import { LightTheme, styled } from "baseui";
import { FormControl } from "baseui/form-control";
import { Input } from "baseui/input";
import { Select, type Value } from "baseui/select";
import { Button } from "baseui/button";
import { FlexGrid, FlexGridItem } from "baseui/flex-grid";
import { ArrowRight } from "baseui/icon";
import { Textarea } from "baseui/textarea";
import { HeadingXSmall } from "baseui/typography";
import { Spinner } from "baseui/spinner";
import { createBooking } from "./slices/checkoutSlice.ts";
import toaster, { ToasterContainer } from "baseui/toast/toaster";

const FormContainer = styled("div", {
  maxWidth: "800px",
  margin: "40px auto",
  padding: "20px",
  backgroundColor: LightTheme.colors.backgroundPrimary,
  borderRadius: LightTheme.sizing.scale500,
  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
});

const Section = styled("div", {
  marginBottom: LightTheme.sizing.scale800,
});

const COUNTRIES = [
  { id: "CA", label: "Canada" },
  { id: "US", label: "United States" },
];

const CheckoutForm = () => {
  // Only useState for country selection, since the rest of the form is static
  const [country, setCountry] = useState<Value>([]);

  const { loading } = useAppSelector((state) => state.checkout);
  const dispatch = useAppDispatch();
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // send blank booking data to the mock API
    await dispatch(
      createBooking({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        cardholderName: "",
        cardNumber: 0,
        expiryDate: 0,
        cvv: 0,
        country: "",
        postalCode: "",
        specialRequests: "",
      }),
    ).unwrap();

    toaster.positive("Booking created successfully!");
  };

  return (
    <FormContainer>
      <ToasterContainer />
      <HeadingXSmall>Checkout</HeadingXSmall>

      <form onSubmit={handleSubmit}>
        <Section>
          <FlexGrid
            flexGridColumnCount={[1, 1, 2, 2]}
            flexGridColumnGap="scale800"
            flexGridRowGap="scale600"
          >
            <FlexGridItem>
              <FormControl label="First Name">
                <Input
                  placeholder="Margaret"
                  required
                  aria-label="First Name"
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Last Name">
                <Input placeholder="Hamilton" required aria-label="Last Name" />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Email">
                <Input
                  placeholder="example@domain.com"
                  required
                  aria-label="Email"
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Phone Number">
                <Input
                  placeholder="Enter your phone number"
                  required
                  aria-label="Phone Number"
                />
              </FormControl>
            </FlexGridItem>
          </FlexGrid>
        </Section>
        <Section>
          <HeadingXSmall>Payment Information</HeadingXSmall>
          <FlexGrid
            flexGridColumnCount={[1, 1, 2, 2]}
            flexGridColumnGap="scale800"
            flexGridRowGap="scale600"
          >
            <FlexGridItem>
              <FormControl label="Cardholder Name">
                <Input
                  placeholder="Margaret E. Hamilton"
                  required
                  aria-label="Cardholder Name"
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Card Number">
                <Input
                  placeholder="0000 0000 0000 0000"
                  required
                  aria-label="Card Number"
                  overrides={{
                    MaskToggleButton: { style: { display: "none" } },
                  }}
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Expiry Date (MM/YY)">
                <Input
                  placeholder="MM/YY"
                  required
                  aria-label="Card Expiry Date"
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="CVV/CVC">
                <Input
                  type="password"
                  placeholder="123"
                  required
                  maxLength={4}
                  aria-label="Card CVV or CVC"
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Country/Region">
                <Select
                  options={COUNTRIES}
                  required
                  aria-label="Country"
                  labelKey="label"
                  valueKey="id"
                  placeholder="Select your country"
                  value={country}
                  onChange={({ value }) => setCountry(value)}
                />
              </FormControl>
            </FlexGridItem>
            <FlexGridItem>
              <FormControl label="Postal Code / ZIP">
                <Input
                  placeholder="V6B 1A1"
                  required
                  aria-label="Postal Code or ZIP"
                />
              </FormControl>
            </FlexGridItem>
          </FlexGrid>
        </Section>

        <Section>
          <HeadingXSmall>Special Requests</HeadingXSmall>
          <Textarea
            placeholder="Type your special requests here"
            aria-label="Special Request"
          />
        </Section>
        <Button
          disabled={loading}
          type="submit"
          startEnhancer={() => <ArrowRight size={24} />}
        >
          {loading ? <Spinner /> : "Place Booking"}
        </Button>
      </form>
    </FormContainer>
  );
};

export default CheckoutForm;
