import { HeadingLevel, Heading } from "baseui/heading";
import { Block } from "baseui/block";
import { FlexGrid, FlexGridItem } from "baseui/flex-grid";
import { useStyletron } from "baseui";
import { mockHotels } from "./data/hoteldata.ts";
import Grid from "baseui/layout-grid/grid";
import { BEHAVIOR, Cell } from "baseui/layout-grid";
import { StyledAction } from "baseui/tag";
import { Button } from "baseui/button";
import { StarRating } from "baseui/rating";
import ReviewModal from "./ReviewModal.tsx";
import React from "react";
import RoomCard from "./RoomCard.tsx";
import { StyledBody } from "baseui/card";
import { ParagraphMedium } from "baseui/typography";
import type { Hotel } from "./types/hotel.ts";
import type { Room } from "./types/room.ts";

function HotelImage({ image }: { image: string }) {
  const [css] = useStyletron();

  return (
    <StyledAction
      className={css({
        width: "100%",
      })}
      onClick={() => alert("TODO open image modal")} //TODO open image modal
    >
      <img
        src={image}
        className={css({
          objectFit: "contain",
          aspectRatio: "1/1",
          width: "100%",
        })}
        alt={"User generated image."}
      />
    </StyledAction>
  );
}

export default function HotelDetailsPage() {
  const [css] = useStyletron();
  const [isOpen, setIsOpen] = React.useState(false);

  const parts = window.location.pathname.split("/");
  const lastPart = parts.pop() || parts.pop();
  if (!lastPart) {
    return <Block>Invalid ID</Block>;
  }
  let hotel = mockHotels.find((x) => x.id === lastPart);
  if (!hotel) {
    return <Block>No Item</Block>;
  }
  hotel = hotel as Hotel;
  const rooms = hotel.rooms;
  let ratingSum = 0;
  hotel.reviews.map((review) => {
    ratingSum += review.rating;
  });
  const averageRating = ratingSum / hotel.reviews.length;

  return (
    <Block>
      <ReviewModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reviews={hotel.reviews}
      ></ReviewModal>
      <Grid gridColumns={12} behavior={BEHAVIOR.fluid}>
        <Cell span={4}>
          <Block height={"350px"} overflow={"hidden"} marginBottom={"scale400"}>
            <HeadingLevel>
              <Heading styleLevel={4}>{hotel.name}</Heading>
              <Heading styleLevel={5}>Reviews</Heading>
            </HeadingLevel>
            <StarRating numItems={5} size={22} value={averageRating} readOnly />
            <Block marginTop={"4px"} marginLeft={"0"}>
              <Button
                kind="primary"
                size="large"
                onClick={() => setIsOpen(true)}
                overrides={{}}
              >
                View Reviews
              </Button>
            </Block>
            <HeadingLevel>
              <Heading styleLevel={5}>Description</Heading>
            </HeadingLevel>
            <Block marginTop="scale400">
              <StyledBody>
                {hotel.desc.length > 0 ? hotel.desc : "No description."}
              </StyledBody>
            </Block>
          </Block>
        </Cell>
        <Cell span={8}>
          <Grid gridColumns={12}>
            <Cell span={6}>
              <Block
                height={"350px"}
                width={"100%"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
            </Cell>
            <Cell span={3}>
              <Block
                height={"calc(175px - 16px * 2)"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
              <Block
                height={"calc(175px - 16px * 2)"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
            </Cell>
            <Cell span={3}>
              <Block
                height={"calc(175px - 16px * 2)"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
              <Block
                height={"calc(175px - 16px * 2)"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
            </Cell>
          </Grid>
        </Cell>
      </Grid>
      <Grid gridColumns={12} behavior={BEHAVIOR.fluid}>
        <Cell span={12}>
          <Block>
            <HeadingLevel>
              <Heading styleLevel={5}>Accessibility Features</Heading>
            </HeadingLevel>
            <Block
              display="flex"
              flexDirection="row"
              gridColumnGap="10px"
              className={css({
                flexWrap: "wrap",
              })}
            >
              {hotel.accessibilityFeatures.map((key) => (
                <Block
                  display={"flex"}
                  alignItems={"center"}
                  justifyContent={"center"}
                  padding={"scale400"}
                  className={css({
                    border: "2px solid #CCC",
                    borderRadius: "4px",
                  })}
                >
                  <ParagraphMedium margin={"0"}>{key[1]}</ParagraphMedium>
                </Block>
              ))}
            </Block>
          </Block>
        </Cell>
      </Grid>
      <FlexGrid
        flexGridColumnCount={3}
        flexGridColumnGap="30px"
        flexGridRowGap="30px"
        className={css({
          padding: "16px 16px",
        })}
      >
        {rooms.map((room: Room) => {
          return (
            <FlexGridItem height={"230px"}>
              <RoomCard room={room} />
            </FlexGridItem>
          );
        })}
      </FlexGrid>
    </Block>
  );
}
