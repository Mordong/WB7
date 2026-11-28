defineRule("day_time_lights", {
//  whenChanged: ["wb-mdm3_79/K1", "wb-mdm3_79/K2"],
  when: cron("0 1 8 * *"), 
  then: function(newValue, devName, cellName) {
	  dev["wb-mdm3_79/Channel 1"] = 75;
      dev["wb-mdm3_79/Channel 2"] = 75;
      dev["wb-mdm3_95/Channel 3"] = 75;
  }
});

defineRule("night_time_lights", {
//  whenChanged: ["wb-mdm3_79/K1", "wb-mdm3_79/K2"],
  when: cron("0 59 23 * *"), 
  then: function(newValue, devName, cellName) {
	  dev["wb-mdm3_79/Channel 1"] = 20;
      dev["wb-mdm3_79/Channel 2"] = 20;
      dev["wb-mdm3_95/Channel 3"] = 20;
  }
});
