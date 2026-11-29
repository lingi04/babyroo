const test = require('node:test');
const assert = require('node:assert/strict');
const { RuleBasedRecommender } = require('../dist/modules/recommendations/domain/rule-based-recommender');
const event = { id:'museum', title:'Museum', startsAt:'1970-01-01', endsAt:'9999-12-31',
  region:'서울', locality:'용산구', category:'exhibition', priceType:'free',
  reservationStatus:'unknown', ageMinMonths:0, tags:[], summary:'',
  visitPolicy:{version:1,closedDates:['2026-12-07']} };
function recommend(day) {
 return new RuleBasedRecommender().recommend({events:[event],
  children:[{id:'child',nickname:'아이',birthDate:'2021-01-01'}],
  preferences:{resolvedVisitRange:{start:day,end:day}}, requestedAt:'2026-12-01T00:00:00Z'});
}
test('an explicit dated closure excludes only that day and remains visible in caution',()=>{
 assert.equal(recommend('2026-12-07').length,0);
 const open=recommend('2026-12-08');
 assert.equal(open.length,1);
 assert.match(open[0].caution,/2026-12-07/);
});
