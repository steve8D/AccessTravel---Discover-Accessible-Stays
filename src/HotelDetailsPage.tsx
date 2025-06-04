import { HeadingLevel, Heading } from "baseui/heading";
import { Block } from "baseui/block";
import { FlexGrid, FlexGridItem } from "baseui/flex-grid";
import { useStyletron } from "baseui";
import type { Room, Hotel } from "./data/hoteldata.ts";
import { mockHotels } from "./data/hoteldata.ts";
import Grid from "baseui/layout-grid/grid";
import { ALIGNMENT, BEHAVIOR, Cell } from "baseui/layout-grid";
import { StyledAction } from "baseui/tag";
import { Button } from "baseui/button";
import { StarRating } from "baseui/rating";

function HotelImage({ image }: { image: string }) {
  const [css] = useStyletron();

  return (
    <StyledAction
      className={css({
        width: "100%",
      })}
      onClick={() => alert("img")} //TODO open image modal
    >
      <img
        src={image}
        className={css({
          objectFit: "contain",
          aspectRatio: "1/1",
          width: "100%",
        })}
        alt={"test"}
      />
    </StyledAction>
  );
}

export default function HotelDetailsPage() {
  const [css] = useStyletron();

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

  return (
    <Block>
      <Grid gridColumns={12} align={ALIGNMENT.center} behavior={BEHAVIOR.fluid}>
        <Cell span={4} skip={4}>
          <HeadingLevel>
            <Heading
              styleLevel={3}
              className={css({
                textAlign: "center",
              })}
            >
              Accommodation Details
            </Heading>
          </HeadingLevel>
        </Cell>
      </Grid>
      <Grid gridColumns={12} behavior={BEHAVIOR.fluid}>
        <Cell span={4}>
          <Block height={"400px"}>
            <HeadingLevel>
              <Heading styleLevel={4}>{hotel.name}</Heading>
              <Heading styleLevel={5}>Reviews</Heading>
            </HeadingLevel>
            <StarRating numItems={5} size={22} value={4} readOnly />
            <StyledAction>
              <Block marginTop={"16px"}>
                <Button
                  kind="primary"
                  size="large"
                  onClick={() => alert("DING!")} //TODO open reviews modal
                >
                  View Reviews
                </Button>
              </Block>
            </StyledAction>
          </Block>
        </Cell>
        <Cell span={8}>
          <Grid gridColumns={12}>
            <Cell span={6}>
              <Block
                height={"400px"}
                width={"100%"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
            </Cell>
            <Cell span={3}>
              <Block
                height={"168px"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
              <Block
                height={"168px"}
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
                height={"168px"}
                paddingTop={"16px"}
                paddingBottom={"16px"}
                alignItems={"center"}
                display={"flex"}
              >
                <HotelImage image={hotel.image} />
              </Block>
              <Block
                height={"168px"}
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
            <FlexGridItem height={"100px"}>
              <Block
                display={"flex"}
                width={"100%"}
                height={"100%"}
                justifyContent={"center"}
                alignItems={"center"}
                className={css({
                  border: "1px dashed #999",
                  borderRadius: "4px",
                })}
              >
                {room.name}
              </Block>
            </FlexGridItem>
          );
        })}
      </FlexGrid>
    </Block>
  );
}
