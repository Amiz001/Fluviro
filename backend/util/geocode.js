import axios from "axios";

export const getGeoCode = async (locationString) => {
  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${locationString}&key=${process.env.GOOGLE_MAPS_KEY}`;

    const response = await axios.get(url);

    if (response.data.results.length === 0) {
      console.log("Cordinates not returned");
      return null;
    }

    const result = response.data.results[0];

    const lat = result.geometry.location.lat;
    const lon = result.geometry.location.lng;

    console.log("Latitude  : " + lat + " Longitude : " + lon);

    return { lat, lon };
  } catch (error) {
    console.error("Error while retreiving cordinates : " + error);
  }
};
