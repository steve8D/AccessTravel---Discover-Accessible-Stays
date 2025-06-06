import { HeadingLevel, Heading } from "baseui/heading";
import { useStyletron } from "baseui";
import { Block } from "baseui/block";
import Search from "./components/Search";

function HomePage() {
  const [css] = useStyletron();
  return (
    <HeadingLevel>
      <div
        className={css({
          backgroundImage: "url('public/home-page-cover.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          height: "200px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          margin: "0 auto",
          maxWidth: "1280px",
          "@media (max-width: 1100px)": {
            backgroundImage: "none",
          },
        })}
      >
        <Block
          display="flex"
          flexDirection="column"
          alignItems="flex-start"
          marginBottom="70px"
          width="95%"
        >
          <Heading
            styleLevel={3}
            className={css({
              marginBottom: "8px",
              width: "96%",
            })}
          >
            Making travel accessible
          </Heading>
          <Heading
            styleLevel={6}
            className={css({
              marginTop: "0",
              maxWidth: "700px",
            })}
          >
            Find accommodations with the accessibility features you need.
          </Heading>
        </Block>
      </div>
      <Search></Search>
    </HeadingLevel>
  );
}

export default HomePage;
