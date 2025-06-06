import { Card, StyledBody } from "baseui/card";
import { useStyletron } from "baseui";
import { Grid, Cell } from "baseui/layout-grid";
import { Block } from "baseui/block";
import type { Room } from "./data/hoteldata.ts";
import { Heading, HeadingLevel } from "baseui/heading";
import { Button } from "baseui/button";

type RoomCardProps = {
  room: Room;
};

/**
 * ReviewCard component displays a single review with user details, rating, photo, and review text.
 * @param {Review} review - The review object containing user details, rating, photo, and review text.
 */

const RoomCard = ({ room }: RoomCardProps) => {
  const [css, theme] = useStyletron();

  return (
    <Block marginBottom={theme.sizing.scale600} width={"100%"} height={"100%"}>
      <Card overrides={{ Root: { style: { width: "100%", height: "100%" } } }}>
        <Grid gridColumns={12}>
          <Cell span={5}>
            <Block
              display="flex"
              flexDirection="column"
              height="100%"
              alignItems={"center"}
              width={"100%"}
            >
              <HeadingLevel>
                <Heading styleLevel={6} alignItems={"center"}>
                  {room.name}
                </Heading>
              </HeadingLevel>
              <Block
                alignItems="normal"
                width={"100%"}
                overflow={"hidden"}
                className={css({
                  textWrap: "nowrap",
                })}
              >
                <StyledBody>
                  {room.desc.length > 0 ? room.desc : "No description."}
                </StyledBody>
                <StyledBody>
                  Price per Night: <br /> ${room.pricePerNight.toString()}
                </StyledBody>
                <Button
                  kind="secondary"
                  size="mini"
                  onClick={
                    () => alert("TODO redirect to booking page for room") //TODO open image modal Book
                  }
                >
                  Book
                </Button>
              </Block>
            </Block>
          </Cell>
          <Cell span={7}>
            <Block
              as="img"
              width="100%"
              height="100%"
              src={room.image}
              className={css({
                objectFit: "contain",
                borderRadius: theme.borders.radius200,
              })}
            />
          </Cell>
        </Grid>
      </Card>
    </Block>
  );
};

export default RoomCard;
